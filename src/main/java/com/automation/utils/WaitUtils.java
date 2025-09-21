package com.automation.utils;

import com.automation.config.ConfigurationManager;
import org.openqa.selenium.*;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.FluentWait;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.Duration;
import java.util.List;
import java.util.function.Function;

/**
 * Utility class for WebDriver waits
 * Provides various wait strategies and conditions
 * Optimized for parallel execution and reliability
 */
public class WaitUtils {
    private static final Logger logger = LoggerFactory.getLogger(WaitUtils.class);
    
    private final WebDriver driver;
    private final WebDriverWait wait;
    private final FluentWait<WebDriver> fluentWait;
    private final ConfigurationManager config;
    
    public WaitUtils(WebDriver driver) {
        this.driver = driver;
        this.config = ConfigurationManager.getInstance();
        
        // Initialize WebDriverWait with explicit timeout
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(config.getExplicitWait()));
        
        // Initialize FluentWait with polling and timeout
        this.fluentWait = new FluentWait<>(driver)
                .withTimeout(Duration.ofSeconds(config.getExplicitWait()))
                .pollingEvery(Duration.ofMilliseconds(500))
                .ignoring(NoSuchElementException.class)
                .ignoring(StaleElementReferenceException.class);
    }
    
    /**
     * Wait for element to be visible
     * @param element WebElement to wait for
     * @return WebElement when visible
     */
    public WebElement waitForElementVisible(WebElement element) {
        logger.debug("Waiting for element to be visible: {}", element);
        return wait.until(ExpectedConditions.visibilityOf(element));
    }
    
    /**
     * Wait for element to be visible by locator
     * @param locator By locator
     * @return WebElement when visible
     */
    public WebElement waitForElementVisible(By locator) {
        logger.debug("Waiting for element to be visible: {}", locator);
        return wait.until(ExpectedConditions.visibilityOfElementLocated(locator));
    }
    
    /**
     * Wait for element to be clickable
     * @param element WebElement to wait for
     * @return WebElement when clickable
     */
    public WebElement waitForElementClickable(WebElement element) {
        logger.debug("Waiting for element to be clickable: {}", element);
        return wait.until(ExpectedConditions.elementToBeClickable(element));
    }
    
    /**
     * Wait for element to be clickable by locator
     * @param locator By locator
     * @return WebElement when clickable
     */
    public WebElement waitForElementClickable(By locator) {
        logger.debug("Waiting for element to be clickable: {}", locator);
        return wait.until(ExpectedConditions.elementToBeClickable(locator));
    }
    
    /**
     * Wait for element to be present
     * @param locator By locator
     * @return WebElement when present
     */
    public WebElement waitForElementPresent(By locator) {
        logger.debug("Waiting for element to be present: {}", locator);
        return wait.until(ExpectedConditions.presenceOfElementLocated(locator));
    }
    
    /**
     * Wait for all elements to be present
     * @param locator By locator
     * @return List of WebElements when present
     */
    public List<WebElement> waitForElementsPresent(By locator) {
        logger.debug("Waiting for elements to be present: {}", locator);
        return wait.until(ExpectedConditions.presenceOfAllElementsLocatedBy(locator));
    }
    
    /**
     * Wait for element to disappear
     * @param locator By locator
     * @return true if element disappeared
     */
    public boolean waitForElementToDisappear(By locator) {
        logger.debug("Waiting for element to disappear: {}", locator);
        return wait.until(ExpectedConditions.invisibilityOfElementLocated(locator));
    }
    
    /**
     * Wait for element to disappear
     * @param element WebElement to wait for
     * @return true if element disappeared
     */
    public boolean waitForElementToDisappear(WebElement element) {
        logger.debug("Waiting for element to disappear: {}", element);
        return wait.until(ExpectedConditions.invisibilityOf(element));
    }
    
    /**
     * Wait for text to be present in element
     * @param element WebElement to check
     * @param text Text to wait for
     * @return true if text is present
     */
    public boolean waitForTextToBePresentInElement(WebElement element, String text) {
        logger.debug("Waiting for text '{}' to be present in element: {}", text, element);
        return wait.until(ExpectedConditions.textToBePresentInElement(element, text));
    }
    
    /**
     * Wait for text to be present in element by locator
     * @param locator By locator
     * @param text Text to wait for
     * @return true if text is present
     */
    public boolean waitForTextToBePresentInElement(By locator, String text) {
        logger.debug("Waiting for text '{}' to be present in element: {}", text, locator);
        return wait.until(ExpectedConditions.textToBePresentInElementLocated(locator, text));
    }
    
    /**
     * Wait for title to contain text
     * @param title Title text to wait for
     * @return true if title contains text
     */
    public boolean waitForTitleContains(String title) {
        logger.debug("Waiting for title to contain: {}", title);
        return wait.until(ExpectedConditions.titleContains(title));
    }
    
    /**
     * Wait for title to be exact
     * @param title Exact title to wait for
     * @return true if title matches
     */
    public boolean waitForTitleToBe(String title) {
        logger.debug("Waiting for title to be: {}", title);
        return wait.until(ExpectedConditions.titleIs(title));
    }
    
    /**
     * Wait for URL to contain text
     * @param urlPart URL part to wait for
     * @return true if URL contains text
     */
    public boolean waitForUrlContains(String urlPart) {
        logger.debug("Waiting for URL to contain: {}", urlPart);
        return wait.until(ExpectedConditions.urlContains(urlPart));
    }
    
    /**
     * Wait for URL to be exact
     * @param url Exact URL to wait for
     * @return true if URL matches
     */
    public boolean waitForUrlToBe(String url) {
        logger.debug("Waiting for URL to be: {}", url);
        return wait.until(ExpectedConditions.urlToBe(url));
    }
    
    /**
     * Wait for alert to be present
     * @return Alert when present
     */
    public Alert waitForAlert() {
        logger.debug("Waiting for alert to be present");
        return wait.until(ExpectedConditions.alertIsPresent());
    }
    
    /**
     * Wait for frame to be available and switch to it
     * @param locator Frame locator
     * @return WebDriver after switching to frame
     */
    public WebDriver waitForFrameAndSwitchToIt(By locator) {
        logger.debug("Waiting for frame and switching to it: {}", locator);
        return wait.until(ExpectedConditions.frameToBeAvailableAndSwitchToIt(locator));
    }
    
    /**
     * Wait for frame to be available and switch to it
     * @param element Frame WebElement
     * @return WebDriver after switching to frame
     */
    public WebDriver waitForFrameAndSwitchToIt(WebElement element) {
        logger.debug("Waiting for frame and switching to it: {}", element);
        return wait.until(ExpectedConditions.frameToBeAvailableAndSwitchToIt(element));
    }
    
    /**
     * Wait for page to load completely
     */
    public void waitForPageLoad() {
        logger.debug("Waiting for page to load completely");
        wait.until(driver -> {
            JavascriptExecutor js = (JavascriptExecutor) driver;
            String readyState = (String) js.executeScript("return document.readyState");
            return "complete".equals(readyState);
        });
    }
    
    /**
     * Wait for jQuery to complete (if jQuery is present)
     */
    public void waitForJQuery() {
        logger.debug("Waiting for jQuery to complete");
        wait.until(driver -> {
            JavascriptExecutor js = (JavascriptExecutor) driver;
            try {
                Boolean jqueryReady = (Boolean) js.executeScript("return jQuery.active == 0");
                return jqueryReady;
            } catch (WebDriverException e) {
                // jQuery not present
                return true;
            }
        });
    }
    
    /**
     * Wait for Angular to complete (if Angular is present)
     */
    public void waitForAngular() {
        logger.debug("Waiting for Angular to complete");
        wait.until(driver -> {
            JavascriptExecutor js = (JavascriptExecutor) driver;
            try {
                Object pendingTasks = js.executeScript("return angular.element(document).injector().get('$http').pendingRequests.length");
                return pendingTasks.equals(0L);
            } catch (WebDriverException e) {
                // Angular not present
                return true;
            }
        });
    }
    
    /**
     * Wait for custom condition with fluent wait
     * @param condition Custom condition function
     * @param <T> Return type
     * @return Result of condition
     */
    public <T> T waitForCondition(Function<WebDriver, T> condition) {
        logger.debug("Waiting for custom condition");
        return fluentWait.until(condition);
    }
    
    /**
     * Wait for element attribute to contain value
     * @param element WebElement to check
     * @param attribute Attribute name
     * @param value Value to wait for
     * @return true if attribute contains value
     */
    public boolean waitForAttributeContains(WebElement element, String attribute, String value) {
        logger.debug("Waiting for attribute '{}' to contain '{}' in element: {}", attribute, value, element);
        return wait.until(driver -> {
            String attributeValue = element.getAttribute(attribute);
            return attributeValue != null && attributeValue.contains(value);
        });
    }
    
    /**
     * Wait for element attribute to be exact value
     * @param element WebElement to check
     * @param attribute Attribute name
     * @param value Exact value to wait for
     * @return true if attribute equals value
     */
    public boolean waitForAttributeToBe(WebElement element, String attribute, String value) {
        logger.debug("Waiting for attribute '{}' to be '{}' in element: {}", attribute, value, element);
        return wait.until(driver -> {
            String attributeValue = element.getAttribute(attribute);
            return value.equals(attributeValue);
        });
    }
    
    /**
     * Wait with custom timeout
     * @param timeoutInSeconds Custom timeout in seconds
     * @param condition Condition to wait for
     * @param <T> Return type
     * @return Result of condition
     */
    public <T> T waitWithCustomTimeout(int timeoutInSeconds, Function<WebDriver, T> condition) {
        logger.debug("Waiting with custom timeout: {} seconds", timeoutInSeconds);
        WebDriverWait customWait = new WebDriverWait(driver, Duration.ofSeconds(timeoutInSeconds));
        return customWait.until(condition);
    }
    
    /**
     * Wait for element count to be
     * @param locator By locator
     * @param count Expected count
     * @return true if count matches
     */
    public boolean waitForElementCountToBe(By locator, int count) {
        logger.debug("Waiting for element count to be {} for locator: {}", count, locator);
        return wait.until(ExpectedConditions.numberOfElementsToBe(locator, count));
    }
    
    /**
     * Wait for element count to be more than
     * @param locator By locator
     * @param count Minimum count
     * @return true if count is more than expected
     */
    public boolean waitForElementCountToBeMoreThan(By locator, int count) {
        logger.debug("Waiting for element count to be more than {} for locator: {}", count, locator);
        return wait.until(ExpectedConditions.numberOfElementsToBeMoreThan(locator, count));
    }
    
    /**
     * Wait for element count to be less than
     * @param locator By locator
     * @param count Maximum count
     * @return true if count is less than expected
     */
    public boolean waitForElementCountToBeLessThan(By locator, int count) {
        logger.debug("Waiting for element count to be less than {} for locator: {}", count, locator);
        return wait.until(ExpectedConditions.numberOfElementsToBeLessThan(locator, count));
    }
    
    /**
     * Sleep for specified milliseconds (use sparingly)
     * @param milliseconds Milliseconds to sleep
     */
    public void sleep(long milliseconds) {
        try {
            Thread.sleep(milliseconds);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            logger.warn("Sleep interrupted: {}", e.getMessage());
        }
    }
}
