package com.automation.driver;

import com.automation.config.ConfigurationManager;
import io.appium.java_client.AppiumDriver;
import io.appium.java_client.android.AndroidDriver;
import io.appium.java_client.ios.IOSDriver;
import org.openqa.selenium.remote.DesiredCapabilities;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.net.MalformedURLException;
import java.net.URL;
import java.time.Duration;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Mobile Driver Manager for Appium
 * Handles Android and iOS driver instances for mobile testing
 * Supports remote ADB connections and parallel mobile testing
 */
public class MobileDriverManager {
    private static final Logger logger = LoggerFactory.getLogger(MobileDriverManager.class);
    private static volatile MobileDriverManager instance;
    private static final Object lock = new Object();
    
    // Thread-safe storage for AppiumDriver instances
    private final ThreadLocal<AppiumDriver> mobileDriverThreadLocal = new ThreadLocal<>();
    private final ConcurrentHashMap<Long, AppiumDriver> mobileDriverPool = new ConcurrentHashMap<>();
    
    private final ConfigurationManager config;
    
    private MobileDriverManager() {
        this.config = ConfigurationManager.getInstance();
    }
    
    /**
     * Thread-safe singleton instance getter
     * @return MobileDriverManager instance
     */
    public static MobileDriverManager getInstance() {
        if (instance == null) {
            synchronized (lock) {
                if (instance == null) {
                    instance = new MobileDriverManager();
                }
            }
        }
        return instance;
    }
    
    /**
     * Initialize mobile driver for current thread
     * @param platform Platform (Android/iOS)
     * @param deviceName Device name or ADB device ID
     * @return AppiumDriver instance
     */
    public AppiumDriver initializeMobileDriver(String platform, String deviceName) {
        long threadId = Thread.currentThread().getId();
        logger.info("Initializing {} mobile driver for device: {} on thread: {}", platform, deviceName, threadId);
        
        AppiumDriver driver = createMobileDriver(platform, deviceName);
        
        if (driver != null) {
            setupMobileDriver(driver);
            mobileDriverThreadLocal.set(driver);
            mobileDriverPool.put(threadId, driver);
            logger.info("Mobile driver initialized successfully for thread: {}", threadId);
        } else {
            logger.error("Failed to initialize mobile driver for thread: {}", threadId);
            throw new RuntimeException("Failed to initialize AppiumDriver for platform: " + platform);
        }
        
        return driver;
    }
    
    /**
     * Initialize mobile driver with default configuration
     */
    public AppiumDriver initializeMobileDriver() {
        return initializeMobileDriver(config.getMobilePlatform(), config.getConfig().getMobile().getDeviceName());
    }
    
    /**
     * Get mobile driver instance for current thread
     * @return AppiumDriver instance
     */
    public AppiumDriver getMobileDriver() {
        AppiumDriver driver = mobileDriverThreadLocal.get();
        if (driver == null) {
            logger.warn("No mobile driver found for current thread. Initializing default driver.");
            driver = initializeMobileDriver();
        }
        return driver;
    }
    
    /**
     * Create mobile driver based on platform
     * @param platform Platform (Android/iOS)
     * @param deviceName Device name or ADB device ID
     * @return AppiumDriver instance
     */
    private AppiumDriver createMobileDriver(String platform, String deviceName) {
        platform = platform.toLowerCase().trim();
        
        try {
            URL appiumServerUrl = new URL(config.getAppiumServerUrl());
            
            return switch (platform) {
                case "android" -> createAndroidDriver(appiumServerUrl, deviceName);
                case "ios" -> createIOSDriver(appiumServerUrl, deviceName);
                default -> {
                    logger.warn("Platform '{}' not supported. Using Android as default.", platform);
                    yield createAndroidDriver(appiumServerUrl, deviceName);
                }
            };
        } catch (Exception e) {
            logger.error("Error creating mobile driver for platform '{}': {}", platform, e.getMessage());
            throw new RuntimeException("Failed to create AppiumDriver", e);
        }
    }
    
    /**
     * Create Android driver with capabilities
     */
    private AndroidDriver createAndroidDriver(URL appiumServerUrl, String deviceName) {
        DesiredCapabilities capabilities = new DesiredCapabilities();
        
        // Basic Android capabilities
        capabilities.setCapability("platformName", "Android");
        capabilities.setCapability("deviceName", deviceName);
        capabilities.setCapability("automationName", "UiAutomator2");
        
        // Get Android capabilities from config
        var mobileConfig = config.getConfig().getMobile();
        if (mobileConfig.getCapabilities() != null && mobileConfig.getCapabilities().containsKey("android")) {
            @SuppressWarnings("unchecked")
            var androidCaps = (java.util.Map<String, Object>) mobileConfig.getCapabilities().get("android");
            androidCaps.forEach(capabilities::setCapability);
        }
        
        // App-specific capabilities
        if (mobileConfig.getAppPackage() != null && !mobileConfig.getAppPackage().isEmpty()) {
            capabilities.setCapability("appPackage", mobileConfig.getAppPackage());
        }
        if (mobileConfig.getAppActivity() != null && !mobileConfig.getAppActivity().isEmpty()) {
            capabilities.setCapability("appActivity", mobileConfig.getAppActivity());
        }
        
        // Reset capabilities
        capabilities.setCapability("noReset", mobileConfig.isNoReset());
        capabilities.setCapability("fullReset", mobileConfig.isFullReset());
        capabilities.setCapability("autoGrantPermissions", mobileConfig.isAutoGrantPermissions());
        
        // Browser testing capabilities (for mobile web testing)
        capabilities.setCapability("browserName", "Chrome");
        capabilities.setCapability("chromedriverExecutable", "");
        
        // ADB connection settings for remote devices
        capabilities.setCapability("adbExecTimeout", 20000);
        capabilities.setCapability("androidDeviceReadyTimeout", 30);
        capabilities.setCapability("androidInstallTimeout", 90000);
        
        // Performance optimizations
        capabilities.setCapability("skipDeviceInitialization", false);
        capabilities.setCapability("skipServerInstallation", false);
        capabilities.setCapability("ignoreHiddenApiPolicyError", true);
        
        logger.info("Creating Android driver with capabilities: {}", capabilities);
        return new AndroidDriver(appiumServerUrl, capabilities);
    }
    
    /**
     * Create iOS driver with capabilities
     */
    private IOSDriver createIOSDriver(URL appiumServerUrl, String deviceName) {
        DesiredCapabilities capabilities = new DesiredCapabilities();
        
        // Basic iOS capabilities
        capabilities.setCapability("platformName", "iOS");
        capabilities.setCapability("deviceName", deviceName);
        capabilities.setCapability("automationName", "XCUITest");
        
        // Get iOS capabilities from config
        var mobileConfig = config.getConfig().getMobile();
        if (mobileConfig.getCapabilities() != null && mobileConfig.getCapabilities().containsKey("ios")) {
            @SuppressWarnings("unchecked")
            var iosCaps = (java.util.Map<String, Object>) mobileConfig.getCapabilities().get("ios");
            iosCaps.forEach(capabilities::setCapability);
        }
        
        // Browser testing for iOS
        capabilities.setCapability("browserName", "Safari");
        
        // Reset capabilities
        capabilities.setCapability("noReset", mobileConfig.isNoReset());
        capabilities.setCapability("fullReset", mobileConfig.isFullReset());
        
        logger.info("Creating iOS driver with capabilities: {}", capabilities);
        return new IOSDriver(appiumServerUrl, capabilities);
    }
    
    /**
     * Setup mobile driver with common configurations
     */
    private void setupMobileDriver(AppiumDriver driver) {
        // Set timeouts
        driver.manage().timeouts()
                .implicitlyWait(Duration.ofSeconds(config.getImplicitWait()));
        
        logger.debug("Mobile driver setup completed for thread: {}", Thread.currentThread().getId());
    }
    
    /**
     * Quit mobile driver for current thread
     */
    public void quitMobileDriver() {
        long threadId = Thread.currentThread().getId();
        AppiumDriver driver = mobileDriverThreadLocal.get();
        
        if (driver != null) {
            try {
                driver.quit();
                logger.info("Mobile driver quit successfully for thread: {}", threadId);
            } catch (Exception e) {
                logger.warn("Error while quitting mobile driver for thread {}: {}", threadId, e.getMessage());
            } finally {
                mobileDriverThreadLocal.remove();
                mobileDriverPool.remove(threadId);
            }
        } else {
            logger.warn("No mobile driver found to quit for thread: {}", threadId);
        }
    }
    
    /**
     * Quit all mobile driver instances
     */
    public void quitAllMobileDrivers() {
        logger.info("Quitting all mobile driver instances. Active drivers: {}", mobileDriverPool.size());
        
        mobileDriverPool.values().parallelStream().forEach(driver -> {
            try {
                if (driver != null) {
                    driver.quit();
                }
            } catch (Exception e) {
                logger.warn("Error while quitting mobile driver: {}", e.getMessage());
            }
        });
        
        mobileDriverPool.clear();
        logger.info("All mobile driver instances have been quit");
    }
    
    /**
     * Get count of active mobile driver instances
     */
    public int getActiveMobileDriverCount() {
        return mobileDriverPool.size();
    }
    
    /**
     * Check if mobile driver exists for current thread
     */
    public boolean hasMobileDriver() {
        return mobileDriverThreadLocal.get() != null;
    }
    
    /**
     * Navigate to URL (for mobile web testing)
     */
    public void navigateToUrl(String url) {
        AppiumDriver driver = getMobileDriver();
        logger.info("Navigating to URL: {} on mobile thread: {}", url, Thread.currentThread().getId());
        driver.get(url);
    }
    
    /**
     * Navigate to base URL from configuration
     */
    public void navigateToBaseUrl() {
        navigateToUrl(config.getBaseUrl());
    }
    
    /**
     * Get current context (NATIVE_APP or WEBVIEW)
     */
    public String getCurrentContext() {
        return getMobileDriver().getContext();
    }
    
    /**
     * Switch to web context for hybrid app testing
     */
    public void switchToWebContext() {
        AppiumDriver driver = getMobileDriver();
        var contexts = driver.getContextHandles();
        for (String context : contexts) {
            if (context.contains("WEBVIEW")) {
                driver.context(context);
                logger.info("Switched to web context: {}", context);
                return;
            }
        }
        logger.warn("No web context found");
    }
    
    /**
     * Switch to native context
     */
    public void switchToNativeContext() {
        AppiumDriver driver = getMobileDriver();
        driver.context("NATIVE_APP");
        logger.info("Switched to native context");
    }
    
    /**
     * Install app (Android only)
     */
    public void installApp(String appPath) {
        AppiumDriver driver = getMobileDriver();
        if (driver instanceof AndroidDriver androidDriver) {
            androidDriver.installApp(appPath);
            logger.info("App installed: {}", appPath);
        } else {
            logger.warn("Install app not supported for current platform");
        }
    }
    
    /**
     * Remove app (Android only)
     */
    public void removeApp(String bundleId) {
        AppiumDriver driver = getMobileDriver();
        if (driver instanceof AndroidDriver androidDriver) {
            androidDriver.removeApp(bundleId);
            logger.info("App removed: {}", bundleId);
        } else {
            logger.warn("Remove app not supported for current platform");
        }
    }
    
    /**
     * Check if app is installed
     */
    public boolean isAppInstalled(String bundleId) {
        AppiumDriver driver = getMobileDriver();
        if (driver instanceof AndroidDriver androidDriver) {
            return androidDriver.isAppInstalled(bundleId);
        }
        logger.warn("App installed check not supported for current platform");
        return false;
    }
}
