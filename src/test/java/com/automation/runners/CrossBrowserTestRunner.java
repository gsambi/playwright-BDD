package com.automation.runners;

import com.automation.config.ConfigurationManager;
import com.automation.driver.DriverManager;
import io.cucumber.testng.AbstractTestNGCucumberTests;
import io.cucumber.testng.CucumberOptions;
import org.testng.annotations.*;

/**
 * Cross Browser Test Runner
 * Executes tests across multiple browsers in parallel
 * Supports Chrome, Firefox, Edge, and Safari
 */
@CucumberOptions(
        features = "src/test/resources/features",
        glue = {"com.automation.steps", "com.automation.hooks"},
        plugin = {
                "pretty",
                "html:target/cucumber-reports/cross-browser",
                "json:target/cucumber-reports/cross-browser/Cucumber.json",
                "junit:target/cucumber-reports/cross-browser/Cucumber.xml",
                "com.aventstack.extentreports.cucumber.adapter.ExtentCucumberAdapter:"
        },
        monochrome = true,
        publish = false
)
public class CrossBrowserTestRunner extends AbstractTestNGCucumberTests {
    
    private ConfigurationManager config;
    
    @BeforeSuite
    public void beforeSuite() {
        System.out.println("=== Cross Browser Test Suite Started ===");
        config = ConfigurationManager.getInstance();
        
        // Get browser list from system property or use default
        String browserList = System.getProperty("browser.list", "chrome,firefox,edge");
        System.out.printf("Running tests on browsers: %s%n", browserList);
    }
    
    @AfterSuite
    public void afterSuite() {
        DriverManager.getInstance().quitAllDrivers();
        System.out.println("=== Cross Browser Test Suite Completed ===");
    }
    
    /**
     * Data provider for cross-browser testing
     * Provides browser names for parallel execution
     */
    @DataProvider(name = "browsers", parallel = true)
    public Object[][] browsersDataProvider() {
        String browserList = System.getProperty("browser.list", "chrome,firefox,edge");
        String[] browsers = browserList.split(",");
        
        Object[][] browserData = new Object[browsers.length][1];
        for (int i = 0; i < browsers.length; i++) {
            browserData[i][0] = browsers[i].trim();
        }
        
        return browserData;
    }
    
    /**
     * Test method for cross-browser execution
     * @param browserName Browser name to execute tests on
     */
    @Test(dataProvider = "browsers")
    public void runCrossBrowserTests(String browserName) {
        System.out.printf("Starting tests on browser: %s (Thread: %d)%n", 
                browserName, Thread.currentThread().getId());
        
        // Set browser for current thread
        System.setProperty("browser", browserName);
        
        try {
            // Initialize driver for this browser
            DriverManager driverManager = DriverManager.getInstance();
            driverManager.initializeDriver(browserName);
            
            // Execute cucumber scenarios
            this.runCucumberTests();
            
        } finally {
            // Cleanup driver for current thread
            DriverManager.getInstance().quitDriver();
        }
    }
    
    /**
     * Execute Cucumber tests for current thread
     */
    private void runCucumberTests() {
        // This method would contain the logic to execute Cucumber scenarios
        // For now, it's a placeholder. In a real implementation, you would
        // need to programmatically execute Cucumber scenarios
        System.out.printf("Executing Cucumber tests on thread: %d%n", Thread.currentThread().getId());
    }
    
    @Override
    @DataProvider(parallel = true)
    public Object[][] scenarios() {
        return super.scenarios();
    }
}
