package com.automation.driver;

import com.automation.config.ConfigurationManager;
import io.github.bonigarcia.wdm.WebDriverManager;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.edge.EdgeDriver;
import org.openqa.selenium.edge.EdgeOptions;
import org.openqa.selenium.firefox.FirefoxDriver;
import org.openqa.selenium.firefox.FirefoxOptions;
import org.openqa.selenium.remote.RemoteWebDriver;
import org.openqa.selenium.safari.SafariDriver;
import org.openqa.selenium.safari.SafariOptions;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.net.MalformedURLException;
import java.net.URL;
import java.time.Duration;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Thread-safe Singleton WebDriver Manager
 * Handles WebDriver instances for parallel execution
 * Supports cross-browser testing and grid execution
 * Optimized for handling 2000+ test cases with 20+ parallel threads
 */
public class DriverManager {
    private static final Logger logger = LoggerFactory.getLogger(DriverManager.class);
    private static volatile DriverManager instance;
    private static final Object lock = new Object();
    
    // Thread-safe storage for WebDriver instances
    private final ThreadLocal<WebDriver> driverThreadLocal = new ThreadLocal<>();
    private final ConcurrentHashMap<Long, WebDriver> driverPool = new ConcurrentHashMap<>();
    
    private final ConfigurationManager config;
    
    private DriverManager() {
        this.config = ConfigurationManager.getInstance();
    }
    
    /**
     * Thread-safe singleton instance getter
     * @return DriverManager instance
     */
    public static DriverManager getInstance() {
        if (instance == null) {
            synchronized (lock) {
                if (instance == null) {
                    instance = new DriverManager();
                }
            }
        }
        return instance;
    }
    
    /**
     * Initialize WebDriver for current thread
     * @param browserName Browser name (chrome, firefox, edge, safari)
     * @return WebDriver instance
     */
    public WebDriver initializeDriver(String browserName) {
        long threadId = Thread.currentThread().getId();
        logger.info("Initializing {} driver for thread: {}", browserName, threadId);
        
        WebDriver driver = createDriver(browserName);
        
        if (driver != null) {
            setupDriver(driver);
            driverThreadLocal.set(driver);
            driverPool.put(threadId, driver);
            logger.info("Driver initialized successfully for thread: {}", threadId);
        } else {
            logger.error("Failed to initialize driver for thread: {}", threadId);
            throw new RuntimeException("Failed to initialize WebDriver for browser: " + browserName);
        }
        
        return driver;
    }
    
    /**
     * Get WebDriver instance for current thread
     * @return WebDriver instance
     */
    public WebDriver getDriver() {
        WebDriver driver = driverThreadLocal.get();
        if (driver == null) {
            logger.warn("No driver found for current thread. Initializing default driver.");
            driver = initializeDriver(config.getBrowser());
        }
        return driver;
    }
    
    /**
     * Create WebDriver based on browser name
     * @param browserName Browser name
     * @return WebDriver instance
     */
    private WebDriver createDriver(String browserName) {
        browserName = browserName.toLowerCase().trim();
        
        try {
            // Check if grid execution is enabled
            if (config.getConfig().getGrid().isEnabled()) {
                return createRemoteDriver(browserName);
            }
            
            return switch (browserName) {
                case "chrome" -> createChromeDriver();
                case "firefox" -> createFirefoxDriver();
                case "edge" -> createEdgeDriver();
                case "safari" -> createSafariDriver();
                default -> {
                    logger.warn("Browser '{}' not supported. Using Chrome as default.", browserName);
                    yield createChromeDriver();
                }
            };
        } catch (Exception e) {
            logger.error("Error creating driver for browser '{}': {}", browserName, e.getMessage());
            throw new RuntimeException("Failed to create WebDriver", e);
        }
    }
    
    /**
     * Create Chrome WebDriver
     */
    private WebDriver createChromeDriver() {
        WebDriverManager.chromedriver().setup();
        ChromeOptions options = new ChromeOptions();
        
        // Add standard options
        options.addArguments("--disable-notifications");
        options.addArguments("--disable-popup-blocking");
        options.addArguments("--disable-dev-shm-usage");
        options.addArguments("--no-sandbox");
        options.addArguments("--disable-extensions");
        options.addArguments("--disable-gpu");
        options.addArguments("--remote-allow-origins=*");
        
        // Add custom options from config
        if (config.getConfig().getBrowser().getBrowsers() != null &&
            config.getConfig().getBrowser().getBrowsers().containsKey("chrome")) {
            var chromeConfig = config.getConfig().getBrowser().getBrowsers().get("chrome");
            if (chromeConfig.getOptions() != null) {
                chromeConfig.getOptions().forEach(options::addArguments);
            }
        }
        
        // Headless mode
        if (config.isHeadless()) {
            options.addArguments("--headless=new");
        }
        
        // Incognito mode
        if (config.getConfig().getBrowser().isIncognito()) {
            options.addArguments("--incognito");
        }
        
        // Performance optimizations for parallel execution
        options.addArguments("--disable-logging");
        options.addArguments("--disable-background-timer-throttling");
        options.addArguments("--disable-backgrounding-occluded-windows");
        options.addArguments("--disable-renderer-backgrounding");
        
        return new ChromeDriver(options);
    }
    
    /**
     * Create Firefox WebDriver
     */
    private WebDriver createFirefoxDriver() {
        WebDriverManager.firefoxdriver().setup();
        FirefoxOptions options = new FirefoxOptions();
        
        // Add standard options
        options.addPreference("dom.webnotifications.enabled", false);
        options.addPreference("media.navigator.permission.disabled", true);
        
        // Add custom options from config
        if (config.getConfig().getBrowser().getBrowsers() != null &&
            config.getConfig().getBrowser().getBrowsers().containsKey("firefox")) {
            var firefoxConfig = config.getConfig().getBrowser().getBrowsers().get("firefox");
            if (firefoxConfig.getOptions() != null) {
                firefoxConfig.getOptions().forEach(options::addArguments);
            }
        }
        
        // Headless mode
        if (config.isHeadless()) {
            options.addArguments("--headless");
        }
        
        return new FirefoxDriver(options);
    }
    
    /**
     * Create Edge WebDriver
     */
    private WebDriver createEdgeDriver() {
        WebDriverManager.edgedriver().setup();
        EdgeOptions options = new EdgeOptions();
        
        // Add standard options
        options.addArguments("--disable-notifications");
        options.addArguments("--disable-popup-blocking");
        options.addArguments("--disable-dev-shm-usage");
        options.addArguments("--no-sandbox");
        
        // Add custom options from config
        if (config.getConfig().getBrowser().getBrowsers() != null &&
            config.getConfig().getBrowser().getBrowsers().containsKey("edge")) {
            var edgeConfig = config.getConfig().getBrowser().getBrowsers().get("edge");
            if (edgeConfig.getOptions() != null) {
                edgeConfig.getOptions().forEach(options::addArguments);
            }
        }
        
        // Headless mode
        if (config.isHeadless()) {
            options.addArguments("--headless=new");
        }
        
        // Incognito mode
        if (config.getConfig().getBrowser().isIncognito()) {
            options.addArguments("--inprivate");
        }
        
        return new EdgeDriver(options);
    }
    
    /**
     * Create Safari WebDriver
     */
    private WebDriver createSafariDriver() {
        SafariOptions options = new SafariOptions();
        return new SafariDriver(options);
    }
    
    /**
     * Create Remote WebDriver for Grid execution
     */
    private WebDriver createRemoteDriver(String browserName) throws MalformedURLException {
        URL hubUrl = new URL(config.getConfig().getGrid().getHubUrl());
        
        return switch (browserName.toLowerCase()) {
            case "chrome" -> new RemoteWebDriver(hubUrl, new ChromeOptions());
            case "firefox" -> new RemoteWebDriver(hubUrl, new FirefoxOptions());
            case "edge" -> new RemoteWebDriver(hubUrl, new EdgeOptions());
            case "safari" -> new RemoteWebDriver(hubUrl, new SafariOptions());
            default -> new RemoteWebDriver(hubUrl, new ChromeOptions());
        };
    }
    
    /**
     * Setup WebDriver with common configurations
     */
    private void setupDriver(WebDriver driver) {
        // Set timeouts
        driver.manage().timeouts()
                .implicitlyWait(Duration.ofSeconds(config.getImplicitWait()));
        driver.manage().timeouts()
                .pageLoadTimeout(Duration.ofSeconds(config.getPageLoadTimeout()));
        driver.manage().timeouts()
                .scriptTimeout(Duration.ofSeconds(config.getConfig().getExecution().getTimeout().getScriptTimeout()));
        
        // Maximize window if not headless
        if (!config.isHeadless() && config.getConfig().getBrowser().isMaximize()) {
            driver.manage().window().maximize();
        }
        
        logger.debug("WebDriver setup completed for thread: {}", Thread.currentThread().getId());
    }
    
    /**
     * Quit WebDriver for current thread
     */
    public void quitDriver() {
        long threadId = Thread.currentThread().getId();
        WebDriver driver = driverThreadLocal.get();
        
        if (driver != null) {
            try {
                driver.quit();
                logger.info("Driver quit successfully for thread: {}", threadId);
            } catch (Exception e) {
                logger.warn("Error while quitting driver for thread {}: {}", threadId, e.getMessage());
            } finally {
                driverThreadLocal.remove();
                driverPool.remove(threadId);
            }
        } else {
            logger.warn("No driver found to quit for thread: {}", threadId);
        }
    }
    
    /**
     * Quit all WebDriver instances (cleanup method)
     */
    public void quitAllDrivers() {
        logger.info("Quitting all WebDriver instances. Active drivers: {}", driverPool.size());
        
        driverPool.values().parallelStream().forEach(driver -> {
            try {
                if (driver != null) {
                    driver.quit();
                }
            } catch (Exception e) {
                logger.warn("Error while quitting driver: {}", e.getMessage());
            }
        });
        
        driverPool.clear();
        logger.info("All WebDriver instances have been quit");
    }
    
    /**
     * Get count of active WebDriver instances
     */
    public int getActiveDriverCount() {
        return driverPool.size();
    }
    
    /**
     * Check if WebDriver exists for current thread
     */
    public boolean hasDriver() {
        return driverThreadLocal.get() != null;
    }
    
    /**
     * Navigate to URL
     */
    public void navigateToUrl(String url) {
        WebDriver driver = getDriver();
        logger.info("Navigating to URL: {} on thread: {}", url, Thread.currentThread().getId());
        driver.get(url);
    }
    
    /**
     * Navigate to base URL from configuration
     */
    public void navigateToBaseUrl() {
        navigateToUrl(config.getBaseUrl());
    }
    
    /**
     * Refresh current page
     */
    public void refreshPage() {
        WebDriver driver = getDriver();
        logger.info("Refreshing page on thread: {}", Thread.currentThread().getId());
        driver.navigate().refresh();
    }
    
    /**
     * Get current page title
     */
    public String getPageTitle() {
        return getDriver().getTitle();
    }
    
    /**
     * Get current page URL
     */
    public String getCurrentUrl() {
        return getDriver().getCurrentUrl();
    }
}
