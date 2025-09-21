package com.automation.runners;

import com.automation.config.ConfigurationManager;
import com.automation.driver.DriverManager;
import com.automation.driver.MobileDriverManager;
import io.cucumber.junit.Cucumber;
import io.cucumber.junit.CucumberOptions;
import io.cucumber.testng.AbstractTestNGCucumberTests;
import io.cucumber.testng.CucumberOptions;
import org.testng.annotations.*;

/**
 * Main TestNG Cucumber Test Runner
 * Supports parallel execution at scenario and feature level
 * Handles browser initialization and cleanup
 */
@CucumberOptions(
        features = "src/test/resources/features",
        glue = {"com.automation.steps", "com.automation.hooks"},
        plugin = {
                "pretty",
                "html:target/cucumber-reports",
                "json:target/cucumber-reports/Cucumber.json",
                "junit:target/cucumber-reports/Cucumber.xml",
                "com.aventstack.extentreports.cucumber.adapter.ExtentCucumberAdapter:",
                "timeline:target/test-output-thread/"
        },
        monochrome = true,
        publish = false
)
public class TestRunner extends AbstractTestNGCucumberTests {
    
    private ConfigurationManager config;
    private DriverManager driverManager;
    private MobileDriverManager mobileDriverManager;
    
    @BeforeSuite
    public void beforeSuite() {
        System.out.println("=== Test Suite Started ===");
        config = ConfigurationManager.getInstance();
        driverManager = DriverManager.getInstance();
        mobileDriverManager = MobileDriverManager.getInstance();
        
        // Set system properties for Cucumber
        System.setProperty("cucumber.execution.parallel.enabled", 
                String.valueOf(config.isParallelExecutionEnabled()));
        System.setProperty("cucumber.execution.parallel.config.strategy", 
                config.getExecutionMode().equals("scenario") ? "dynamic" : "fixed");
        
        System.out.printf("Execution Mode: %s%n", config.getExecutionMode());
        System.out.printf("Parallel Execution: %s%n", config.isParallelExecutionEnabled());
        System.out.printf("Thread Count: %d%n", config.getThreadCount());
        System.out.printf("Base URL: %s%n", config.getBaseUrl());
    }
    
    @AfterSuite
    public void afterSuite() {
        // Cleanup all drivers
        if (driverManager != null) {
            driverManager.quitAllDrivers();
        }
        if (mobileDriverManager != null) {
            mobileDriverManager.quitAllMobileDrivers();
        }
        
        System.out.printf("Total WebDriver instances created: %d%n", driverManager.getActiveDriverCount());
        System.out.printf("Total Mobile driver instances created: %d%n", mobileDriverManager.getActiveMobileDriverCount());
        System.out.println("=== Test Suite Completed ===");
    }
    
    /**
     * This method configures parallel execution based on execution mode
     * For scenario-level parallel execution
     */
    @Override
    @DataProvider(parallel = true)
    public Object[][] scenarios() {
        if ("scenario".equals(config.getExecutionMode())) {
            return super.scenarios();
        }
        return super.scenarios();
    }
}
