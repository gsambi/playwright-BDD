package com.automation.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.dataformat.yaml.YAMLFactory;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.io.InputStream;
import java.util.Properties;

/**
 * Thread-safe Singleton Configuration Manager
 * Handles configuration loading from YAML and properties files
 * Optimized for fast reading and easy access
 */
public class ConfigurationManager {
    private static final Logger logger = LoggerFactory.getLogger(ConfigurationManager.class);
    private static volatile ConfigurationManager instance;
    private static final Object lock = new Object();
    
    private Config config;
    private Properties systemProperties;
    
    private ConfigurationManager() {
        loadConfiguration();
    }
    
    /**
     * Thread-safe singleton instance getter
     * @return ConfigurationManager instance
     */
    public static ConfigurationManager getInstance() {
        if (instance == null) {
            synchronized (lock) {
                if (instance == null) {
                    instance = new ConfigurationManager();
                }
            }
        }
        return instance;
    }
    
    /**
     * Load configuration from YAML file with fallback to properties
     */
    private void loadConfiguration() {
        try {
            ObjectMapper mapper = new ObjectMapper(new YAMLFactory());
            InputStream configStream = getClass().getClassLoader()
                    .getResourceAsStream("config/application.yml");
            
            if (configStream != null) {
                config = mapper.readValue(configStream, Config.class);
                logger.info("Configuration loaded successfully from application.yml");
            } else {
                logger.warn("application.yml not found, using default configuration");
                config = new Config(); // Default config
            }
            
            // Load system properties for overrides
            systemProperties = System.getProperties();
            
        } catch (IOException e) {
            logger.error("Failed to load configuration: {}", e.getMessage());
            config = new Config(); // Fallback to default
        }
    }
    
    /**
     * Get configuration object
     * @return Config object
     */
    public Config getConfig() {
        return config;
    }
    
    /**
     * Get property with system property override support
     * @param key Property key
     * @param defaultValue Default value if property not found
     * @return Property value
     */
    public String getProperty(String key, String defaultValue) {
        // First check system properties for overrides
        String systemValue = systemProperties.getProperty(key);
        if (systemValue != null) {
            return systemValue;
        }
        
        // Then check environment variables (converted from dot notation)
        String envKey = key.toUpperCase().replace(".", "_");
        String envValue = System.getenv(envKey);
        if (envValue != null) {
            return envValue;
        }
        
        return defaultValue;
    }
    
    /**
     * Get boolean property with override support
     */
    public boolean getBooleanProperty(String key, boolean defaultValue) {
        String value = getProperty(key, String.valueOf(defaultValue));
        return Boolean.parseBoolean(value);
    }
    
    /**
     * Get integer property with override support
     */
    public int getIntProperty(String key, int defaultValue) {
        try {
            String value = getProperty(key, String.valueOf(defaultValue));
            return Integer.parseInt(value);
        } catch (NumberFormatException e) {
            logger.warn("Invalid integer value for key '{}', using default: {}", key, defaultValue);
            return defaultValue;
        }
    }
    
    /**
     * Get execution mode (scenario or feature level parallel execution)
     */
    public String getExecutionMode() {
        return getProperty("execution.mode", config.getExecution().getMode());
    }
    
    /**
     * Get browser name
     */
    public String getBrowser() {
        return getProperty("browser", config.getBrowser().getDefault());
    }
    
    /**
     * Get base URL
     */
    public String getBaseUrl() {
        return getProperty("aut.base_url", config.getAut().getBaseUrl());
    }
    
    /**
     * Get implicit wait timeout
     */
    public int getImplicitWait() {
        return getIntProperty("execution.timeout.implicit_wait", 
                config.getExecution().getTimeout().getImplicitWait());
    }
    
    /**
     * Get explicit wait timeout
     */
    public int getExplicitWait() {
        return getIntProperty("execution.timeout.explicit_wait", 
                config.getExecution().getTimeout().getExplicitWait());
    }
    
    /**
     * Get page load timeout
     */
    public int getPageLoadTimeout() {
        return getIntProperty("execution.timeout.page_load", 
                config.getExecution().getTimeout().getPageLoad());
    }
    
    /**
     * Check if parallel execution is enabled
     */
    public boolean isParallelExecutionEnabled() {
        return getBooleanProperty("execution.parallel.enabled", 
                config.getExecution().getParallel().isEnabled());
    }
    
    /**
     * Get thread count for parallel execution
     */
    public int getThreadCount() {
        return getIntProperty("execution.parallel.thread_count", 
                config.getExecution().getParallel().getThreadCount());
    }
    
    /**
     * Check if browser should run in headless mode
     */
    public boolean isHeadless() {
        return getBooleanProperty("browser.headless", config.getBrowser().isHeadless());
    }
    
    /**
     * Get mobile platform
     */
    public String getMobilePlatform() {
        return getProperty("mobile.platform", config.getMobile().getPlatform());
    }
    
    /**
     * Get Appium server URL
     */
    public String getAppiumServerUrl() {
        return getProperty("mobile.appium_server", config.getMobile().getAppiumServer());
    }
    
    /**
     * Check if extent reports are enabled
     */
    public boolean isExtentReportsEnabled() {
        return getBooleanProperty("reporting.extent_reports.enabled", 
                config.getReporting().getExtentReports().isEnabled());
    }
    
    /**
     * Get extent reports output path
     */
    public String getExtentReportsPath() {
        return getProperty("reporting.extent_reports.output_path", 
                config.getReporting().getExtentReports().getOutputPath());
    }
    
    /**
     * Check if screenshots are enabled
     */
    public boolean areScreenshotsEnabled() {
        return getBooleanProperty("reporting.screenshots.enabled", 
                config.getReporting().getScreenshots().isEnabled());
    }
    
    /**
     * Get screenshots path
     */
    public String getScreenshotsPath() {
        return getProperty("reporting.screenshots.path", 
                config.getReporting().getScreenshots().getPath());
    }
    
    /**
     * Reload configuration (useful for dynamic config changes)
     */
    public void reloadConfiguration() {
        synchronized (lock) {
            loadConfiguration();
            logger.info("Configuration reloaded successfully");
        }
    }
}
