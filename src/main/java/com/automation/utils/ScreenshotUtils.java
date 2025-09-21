package com.automation.utils;

import com.automation.config.ConfigurationManager;
import com.automation.driver.DriverManager;
import org.apache.commons.io.FileUtils;
import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.File;
import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * Utility class for taking screenshots
 * Supports full page and element-specific screenshots
 * Thread-safe and optimized for parallel execution
 */
public class ScreenshotUtils {
    private static final Logger logger = LoggerFactory.getLogger(ScreenshotUtils.class);
    
    private final WebDriver driver;
    private final ConfigurationManager config;
    private final String screenshotPath;
    
    public ScreenshotUtils() {
        this.driver = DriverManager.getInstance().getDriver();
        this.config = ConfigurationManager.getInstance();
        this.screenshotPath = config.getScreenshotsPath();
        createScreenshotDirectory();
    }
    
    public ScreenshotUtils(WebDriver driver) {
        this.driver = driver;
        this.config = ConfigurationManager.getInstance();
        this.screenshotPath = config.getScreenshotsPath();
        createScreenshotDirectory();
    }
    
    /**
     * Create screenshot directory if it doesn't exist
     */
    private void createScreenshotDirectory() {
        File directory = new File(screenshotPath);
        if (!directory.exists()) {
            boolean created = directory.mkdirs();
            if (created) {
                logger.info("Screenshot directory created: {}", screenshotPath);
            } else {
                logger.warn("Failed to create screenshot directory: {}", screenshotPath);
            }
        }
    }
    
    /**
     * Take full page screenshot
     * @param testName Test name for file naming
     * @return Screenshot file path
     */
    public String takeScreenshot(String testName) {
        if (!config.areScreenshotsEnabled()) {
            logger.debug("Screenshots are disabled");
            return null;
        }
        
        try {
            TakesScreenshot takesScreenshot = (TakesScreenshot) driver;
            File sourceFile = takesScreenshot.getScreenshotAs(OutputType.FILE);
            
            String fileName = generateFileName(testName, "full_page");
            String filePath = screenshotPath + File.separator + fileName;
            File destFile = new File(filePath);
            
            FileUtils.copyFile(sourceFile, destFile);
            logger.info("Screenshot taken: {}", filePath);
            
            return filePath;
        } catch (IOException e) {
            logger.error("Failed to take screenshot: {}", e.getMessage());
            return null;
        }
    }
    
    /**
     * Take screenshot on test failure
     * @param testName Test name
     * @param throwable Exception that caused failure
     * @return Screenshot file path
     */
    public String takeScreenshotOnFailure(String testName, Throwable throwable) {
        if (!config.areScreenshotsEnabled() || 
            !config.getConfig().getReporting().getScreenshots().isOnFailure()) {
            return null;
        }
        
        try {
            TakesScreenshot takesScreenshot = (TakesScreenshot) driver;
            File sourceFile = takesScreenshot.getScreenshotAs(OutputType.FILE);
            
            String fileName = generateFileName(testName, "failure");
            String filePath = screenshotPath + File.separator + fileName;
            File destFile = new File(filePath);
            
            FileUtils.copyFile(sourceFile, destFile);
            logger.info("Failure screenshot taken: {} for error: {}", filePath, throwable.getMessage());
            
            return filePath;
        } catch (IOException e) {
            logger.error("Failed to take failure screenshot: {}", e.getMessage());
            return null;
        }
    }
    
    /**
     * Take screenshot on test pass
     * @param testName Test name
     * @return Screenshot file path
     */
    public String takeScreenshotOnPass(String testName) {
        if (!config.areScreenshotsEnabled() || 
            !config.getConfig().getReporting().getScreenshots().isOnPass()) {
            return null;
        }
        
        try {
            TakesScreenshot takesScreenshot = (TakesScreenshot) driver;
            File sourceFile = takesScreenshot.getScreenshotAs(OutputType.FILE);
            
            String fileName = generateFileName(testName, "pass");
            String filePath = screenshotPath + File.separator + fileName;
            File destFile = new File(filePath);
            
            FileUtils.copyFile(sourceFile, destFile);
            logger.info("Pass screenshot taken: {}", filePath);
            
            return filePath;
        } catch (IOException e) {
            logger.error("Failed to take pass screenshot: {}", e.getMessage());
            return null;
        }
    }
    
    /**
     * Take element screenshot
     * @param element WebElement to capture
     * @param testName Test name
     * @return Screenshot file path
     */
    public String takeElementScreenshot(WebElement element, String testName) {
        if (!config.areScreenshotsEnabled()) {
            return null;
        }
        
        try {
            File sourceFile = element.getScreenshotAs(OutputType.FILE);
            
            String fileName = generateFileName(testName, "element");
            String filePath = screenshotPath + File.separator + fileName;
            File destFile = new File(filePath);
            
            FileUtils.copyFile(sourceFile, destFile);
            logger.info("Element screenshot taken: {}", filePath);
            
            return filePath;
        } catch (IOException e) {
            logger.error("Failed to take element screenshot: {}", e.getMessage());
            return null;
        }
    }
    
    /**
     * Take screenshot as byte array (for reports)
     * @return Screenshot as byte array
     */
    public byte[] takeScreenshotAsBytes() {
        if (!config.areScreenshotsEnabled()) {
            return new byte[0];
        }
        
        try {
            TakesScreenshot takesScreenshot = (TakesScreenshot) driver;
            return takesScreenshot.getScreenshotAs(OutputType.BYTES);
        } catch (Exception e) {
            logger.error("Failed to take screenshot as bytes: {}", e.getMessage());
            return new byte[0];
        }
    }
    
    /**
     * Take screenshot as base64 string (for reports)
     * @return Screenshot as base64 string
     */
    public String takeScreenshotAsBase64() {
        if (!config.areScreenshotsEnabled()) {
            return "";
        }
        
        try {
            TakesScreenshot takesScreenshot = (TakesScreenshot) driver;
            return takesScreenshot.getScreenshotAs(OutputType.BASE64);
        } catch (Exception e) {
            logger.error("Failed to take screenshot as base64: {}", e.getMessage());
            return "";
        }
    }
    
    /**
     * Generate unique file name for screenshot
     * @param testName Test name
     * @param type Screenshot type (full_page, failure, pass, element)
     * @return Generated file name
     */
    private String generateFileName(String testName, String type) {
        LocalDateTime now = LocalDateTime.now();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd_HH-mm-ss-SSS");
        String timestamp = now.format(formatter);
        
        // Sanitize test name for file system
        String sanitizedTestName = testName.replaceAll("[^a-zA-Z0-9._-]", "_");
        long threadId = Thread.currentThread().getId();
        
        return String.format("%s_%s_%s_thread-%d.png", sanitizedTestName, type, timestamp, threadId);
    }
    
    /**
     * Clean up old screenshots (optional utility method)
     * @param daysToKeep Number of days to keep screenshots
     */
    public void cleanupOldScreenshots(int daysToKeep) {
        File directory = new File(screenshotPath);
        if (!directory.exists()) {
            return;
        }
        
        File[] files = directory.listFiles();
        if (files == null) {
            return;
        }
        
        long cutoff = System.currentTimeMillis() - (daysToKeep * 24L * 60L * 60L * 1000L);
        int deletedCount = 0;
        
        for (File file : files) {
            if (file.isFile() && file.lastModified() < cutoff) {
                if (file.delete()) {
                    deletedCount++;
                }
            }
        }
        
        if (deletedCount > 0) {
            logger.info("Cleaned up {} old screenshots older than {} days", deletedCount, daysToKeep);
        }
    }
    
    /**
     * Get screenshot directory path
     * @return Screenshot directory path
     */
    public String getScreenshotPath() {
        return screenshotPath;
    }
    
    /**
     * Check if screenshots are enabled
     * @return true if screenshots are enabled
     */
    public boolean areScreenshotsEnabled() {
        return config.areScreenshotsEnabled();
    }
}
