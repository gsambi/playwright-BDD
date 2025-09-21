package com.automation.hooks;

import com.automation.config.ConfigurationManager;
import com.automation.di.DependencyInjector;
import com.automation.driver.DriverManager;
import com.automation.driver.MobileDriverManager;
import com.automation.utils.ScreenshotUtils;
import io.cucumber.java.After;
import io.cucumber.java.AfterStep;
import io.cucumber.java.Before;
import io.cucumber.java.Scenario;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Cucumber Hooks for setup and teardown
 * Handles driver initialization and cleanup
 * Manages screenshots and reporting
 * Thread-safe for parallel execution
 */
public class Hooks {
    private static final Logger logger = LoggerFactory.getLogger(Hooks.class);
    
    private final ConfigurationManager config;
    private final DependencyInjector dependencyInjector;
    private DriverManager driverManager;
    private MobileDriverManager mobileDriverManager;
    private ScreenshotUtils screenshotUtils;
    
    public Hooks() {
        this.config = ConfigurationManager.getInstance();
        this.dependencyInjector = DependencyInjector.getInstance();
    }
    
    /**
     * Before each scenario hook
     * Initializes dependencies and drivers
     */
    @Before
    public void beforeScenario(Scenario scenario) {
        long threadId = Thread.currentThread().getId();
        logger.info("Starting scenario: '{}' on thread: {}", scenario.getName(), threadId);
        
        // Initialize dependency injection container
        dependencyInjector.initializeContainer();
        
        // Get managers from DI container
        driverManager = dependencyInjector.getDriverManager();
        mobileDriverManager = dependencyInjector.getMobileDriverManager();
        
        // Initialize appropriate driver based on tags or configuration
        if (isMobileScenario(scenario)) {
            initializeMobileDriver(scenario);
        } else {
            initializeWebDriver(scenario);
        }
        
        // Initialize screenshot utils
        screenshotUtils = dependencyInjector.getScreenshotUtils();
        
        logger.info("Scenario setup completed for: '{}' on thread: {}", scenario.getName(), threadId);
    }
    
    /**
     * After each scenario hook
     * Handles cleanup and reporting
     */
    @After
    public void afterScenario(Scenario scenario) {
        long threadId = Thread.currentThread().getId();
        logger.info("Completing scenario: '{}' on thread: {} - Status: {}", 
                scenario.getName(), threadId, scenario.getStatus());
        
        // Take screenshot based on scenario status
        handleScreenshots(scenario);
        
        // Clean up drivers based on execution mode
        if ("feature".equals(config.getExecutionMode())) {
            // For feature-level execution, keep driver alive for next scenario in same feature
            logger.debug("Feature-level execution: keeping driver alive for thread: {}", threadId);
        } else {
            // For scenario-level execution, quit driver after each scenario
            cleanupDrivers();
        }
        
        // Clean up dependency injection container
        dependencyInjector.cleanupContainer();
        
        logger.info("Scenario cleanup completed for: '{}' on thread: {}", scenario.getName(), threadId);
    }
    
    /**
     * After each step hook
     * Can be used for step-level screenshots or logging
     */
    @AfterStep
    public void afterStep(Scenario scenario) {
        // Optional: Take screenshot after each step (if enabled)
        if (config.getBooleanProperty("screenshots.after_each_step", false)) {
            takeStepScreenshot(scenario);
        }
    }
    
    /**
     * Initialize web driver based on scenario tags and configuration
     */
    private void initializeWebDriver(Scenario scenario) {
        String browserName = getBrowserFromScenario(scenario);
        
        try {
            driverManager.initializeDriver(browserName);
            logger.info("Web driver initialized: {} for scenario: {}", browserName, scenario.getName());
            
            // Navigate to base URL if configured
            if (config.getBooleanProperty("auto_navigate_to_base_url", true)) {
                driverManager.navigateToBaseUrl();
            }
        } catch (Exception e) {
            logger.error("Failed to initialize web driver for scenario: {} - {}", scenario.getName(), e.getMessage());
            throw new RuntimeException("Driver initialization failed", e);
        }
    }
    
    /**
     * Initialize mobile driver based on scenario tags
     */
    private void initializeMobileDriver(Scenario scenario) {
        String platform = getMobilePlatformFromScenario(scenario);
        String deviceName = getMobileDeviceFromScenario(scenario);
        
        try {
            if (deviceName != null && !deviceName.isEmpty()) {
                mobileDriverManager.initializeMobileDriver(platform, deviceName);
            } else {
                mobileDriverManager.initializeMobileDriver();
            }
            logger.info("Mobile driver initialized: {} on device: {} for scenario: {}", 
                    platform, deviceName, scenario.getName());
        } catch (Exception e) {
            logger.error("Failed to initialize mobile driver for scenario: {} - {}", scenario.getName(), e.getMessage());
            throw new RuntimeException("Mobile driver initialization failed", e);
        }
    }
    
    /**
     * Handle screenshots based on scenario status and configuration
     */
    private void handleScreenshots(Scenario scenario) {
        if (screenshotUtils == null) {
            return;
        }
        
        String scenarioName = scenario.getName().replaceAll("[^a-zA-Z0-9._-]", "_");
        
        if (scenario.isFailed()) {
            // Take failure screenshot
            String screenshotPath = screenshotUtils.takeScreenshotOnFailure(scenarioName, 
                    new RuntimeException("Scenario failed"));
            
            // Attach screenshot to Cucumber report
            if (screenshotPath != null) {
                byte[] screenshot = screenshotUtils.takeScreenshotAsBytes();
                scenario.attach(screenshot, "image/png", "Failure Screenshot");
            }
        } else if (config.getConfig().getReporting().getScreenshots().isOnPass()) {
            // Take pass screenshot if enabled
            String screenshotPath = screenshotUtils.takeScreenshotOnPass(scenarioName);
            
            if (screenshotPath != null) {
                byte[] screenshot = screenshotUtils.takeScreenshotAsBytes();
                scenario.attach(screenshot, "image/png", "Pass Screenshot");
            }
        }
    }
    
    /**
     * Take screenshot after each step
     */
    private void takeStepScreenshot(Scenario scenario) {
        if (screenshotUtils != null) {
            byte[] screenshot = screenshotUtils.takeScreenshotAsBytes();
            if (screenshot.length > 0) {
                scenario.attach(screenshot, "image/png", "Step Screenshot");
            }
        }
    }
    
    /**
     * Clean up drivers for current thread
     */
    private void cleanupDrivers() {
        try {
            if (driverManager != null && driverManager.hasDriver()) {
                driverManager.quitDriver();
            }
            if (mobileDriverManager != null && mobileDriverManager.hasMobileDriver()) {
                mobileDriverManager.quitMobileDriver();
            }
        } catch (Exception e) {
            logger.warn("Error during driver cleanup: {}", e.getMessage());
        }
    }
    
    /**
     * Check if scenario is for mobile testing based on tags
     */
    private boolean isMobileScenario(Scenario scenario) {
        return scenario.getSourceTagNames().stream()
                .anyMatch(tag -> tag.contains("mobile") || tag.contains("android") || tag.contains("ios"));
    }
    
    /**
     * Get browser name from scenario tags or configuration
     */
    private String getBrowserFromScenario(Scenario scenario) {
        // Check for browser-specific tags
        for (String tag : scenario.getSourceTagNames()) {
            if (tag.contains("chrome")) return "chrome";
            if (tag.contains("firefox")) return "firefox";
            if (tag.contains("edge")) return "edge";
            if (tag.contains("safari")) return "safari";
        }
        
        // Check system property for cross-browser testing
        String browserFromProperty = System.getProperty("browser");
        if (browserFromProperty != null && !browserFromProperty.isEmpty()) {
            return browserFromProperty;
        }
        
        // Use default browser from configuration
        return config.getBrowser();
    }
    
    /**
     * Get mobile platform from scenario tags
     */
    private String getMobilePlatformFromScenario(Scenario scenario) {
        for (String tag : scenario.getSourceTagNames()) {
            if (tag.contains("android")) return "Android";
            if (tag.contains("ios")) return "iOS";
        }
        return config.getMobilePlatform();
    }
    
    /**
     * Get mobile device name from scenario tags
     */
    private String getMobileDeviceFromScenario(Scenario scenario) {
        // Look for device-specific tags
        for (String tag : scenario.getSourceTagNames()) {
            if (tag.startsWith("@device:")) {
                return tag.substring(8); // Remove "@device:" prefix
            }
        }
        return config.getConfig().getMobile().getDeviceName();
    }
}
