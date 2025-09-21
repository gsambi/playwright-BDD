package com.automation.runners;

import com.automation.config.ConfigurationManager;
import com.automation.driver.DriverManager;
import com.automation.driver.MobileDriverManager;
import io.cucumber.testng.AbstractTestNGCucumberTests;
import io.cucumber.testng.CucumberOptions;
import org.testng.annotations.AfterSuite;
import org.testng.annotations.BeforeSuite;
import org.testng.annotations.DataProvider;

/**
 * Feature Level Parallel Test Runner
 * Each feature file runs in its own browser instance
 * One browser per feature file with all scenarios
 */
@CucumberOptions(
        features = "src/test/resources/features",
        glue = {"com.automation.steps", "com.automation.hooks"},
        plugin = {
                "pretty",
                "html:target/cucumber-reports/feature-level",
                "json:target/cucumber-reports/feature-level/Cucumber.json",
                "junit:target/cucumber-reports/feature-level/Cucumber.xml",
                "com.aventstack.extentreports.cucumber.adapter.ExtentCucumberAdapter:",
                "timeline:target/test-output-thread/"
        },
        monochrome = true,
        publish = false
)
public class FeatureLevelTestRunner extends AbstractTestNGCucumberTests {
    
    private ConfigurationManager config;
    private DriverManager driverManager;
    private MobileDriverManager mobileDriverManager;
    
    @BeforeSuite
    public void beforeSuite() {
        System.out.println("=== Feature Level Test Suite Started ===");
        config = ConfigurationManager.getInstance();
        driverManager = DriverManager.getInstance();
        mobileDriverManager = MobileDriverManager.getInstance();
        
        // Configure for feature-level parallel execution
        System.setProperty("cucumber.execution.parallel.enabled", "true");
        System.setProperty("cucumber.execution.parallel.config.strategy", "fixed");
        System.setProperty("cucumber.execution.parallel.config.fixed.parallelism", 
                String.valueOf(config.getThreadCount()));
        
        System.out.printf("Feature Level Execution Mode%n");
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
        
        System.out.println("=== Feature Level Test Suite Completed ===");
    }
    
    /**
     * Configure parallel execution at feature level
     * Each feature gets its own thread and browser instance
     */
    @Override
    @DataProvider(parallel = true)
    public Object[][] scenarios() {
        return super.scenarios();
    }
}
