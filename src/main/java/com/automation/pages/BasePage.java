package com.automation.pages;

import com.automation.config.ConfigurationManager;
import com.automation.driver.DriverManager;
import com.automation.utils.WaitUtils;
import org.openqa.selenium.*;
import org.openqa.selenium.support.PageFactory;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.List;

/**
 * Base Page Object Model class
 * Provides common functionality for all page objects
 * Implements Page Object Model pattern with dependency injection
 */
public class BasePage {
    protected final Logger logger = LoggerFactory.getLogger(this.getClass());
    protected final WebDriver driver;
    protected final WaitUtils waitUtils;
    protected final ConfigurationManager config;
    
    public BasePage() {
        this.driver = DriverManager.getInstance().getDriver();
        this.waitUtils = new WaitUtils(driver);
        this.config = ConfigurationManager.getInstance();
        PageFactory.initElements(driver, this);
        logger.debug("Initialized page: {}", this.getClass().getSimpleName());
    }
    
    /**
     * Constructor with dependency injection
     */
    public BasePage(WebDriver driver, WaitUtils waitUtils, ConfigurationManager config) {
        this.driver = driver;
        this.waitUtils = waitUtils;
        this.config = config;
        PageFactory.initElements(driver, this);
        logger.debug("Initialized page with DI: {}", this.getClass().getSimpleName());
    }
    
    /**
     * Navigate to specific URL
     * @param url URL to navigate to
     */
    public void navigateToUrl(String url) {
        logger.info("Navigating to URL: {}", url);
        driver.get(url);
        waitForPageLoad();
    }
    
    /**
     * Navigate to base URL
     */
    public void navigateToBaseUrl() {
        navigateToUrl(config.getBaseUrl());
    }
    
    /**
     * Get page title
     * @return Page title
     */
    public String getPageTitle() {
        return driver.getTitle();
    }
    
    /**
     * Get current URL
     * @return Current URL
     */
    public String getCurrentUrl() {
        return driver.getCurrentUrl();
    }
    
    /**
     * Refresh the current page
     */
    public void refreshPage() {
        logger.info("Refreshing page");
        driver.navigate().refresh();
        waitForPageLoad();
    }
    
    /**
     * Navigate back
     */
    public void navigateBack() {
        logger.info("Navigating back");
        driver.navigate().back();
        waitForPageLoad();
    }
    
    /**
     * Navigate forward
     */
    public void navigateForward() {
        logger.info("Navigating forward");
        driver.navigate().forward();
        waitForPageLoad();
    }
    
    /**
     * Wait for page to load completely
     */
    public void waitForPageLoad() {
        waitUtils.waitForPageLoad();
    }
    
    /**
     * Wait for element to be visible
     * @param element WebElement to wait for
     * @return WebElement when visible
     */
    public WebElement waitForElementVisible(WebElement element) {
        return waitUtils.waitForElementVisible(element);
    }
    
    /**
     * Wait for element to be clickable
     * @param element WebElement to wait for
     * @return WebElement when clickable
     */
    public WebElement waitForElementClickable(WebElement element) {
        return waitUtils.waitForElementClickable(element);
    }
    
    /**
     * Wait for element to be present
     * @param locator By locator
     * @return WebElement when present
     */
    public WebElement waitForElementPresent(By locator) {
        return waitUtils.waitForElementPresent(locator);
    }
    
    /**
     * Wait for element to disappear
     * @param locator By locator
     * @return true if element disappeared
     */
    public boolean waitForElementToDisappear(By locator) {
        return waitUtils.waitForElementToDisappear(locator);
    }
    
    /**
     * Click element with wait
     * @param element WebElement to click
     */
    public void clickElement(WebElement element) {
        waitForElementClickable(element);
        logger.debug("Clicking element: {}", element);
        element.click();
    }
    
    /**
     * Click element with JavaScript
     * @param element WebElement to click
     */
    public void clickElementWithJS(WebElement element) {
        logger.debug("Clicking element with JavaScript: {}", element);
        JavascriptExecutor js = (JavascriptExecutor) driver;
        js.executeScript("arguments[0].click();", element);
    }
    
    /**
     * Send text to element
     * @param element WebElement to send text to
     * @param text Text to send
     */
    public void sendText(WebElement element, String text) {
        waitForElementVisible(element);
        element.clear();
        logger.debug("Sending text '{}' to element: {}", text, element);
        element.sendKeys(text);
    }
    
    /**
     * Send text with JavaScript
     * @param element WebElement to send text to
     * @param text Text to send
     */
    public void sendTextWithJS(WebElement element, String text) {
        logger.debug("Sending text '{}' with JavaScript to element: {}", text, element);
        JavascriptExecutor js = (JavascriptExecutor) driver;
        js.executeScript("arguments[0].value = arguments[1];", element, text);
    }
    
    /**
     * Get text from element
     * @param element WebElement to get text from
     * @return Element text
     */
    public String getText(WebElement element) {
        waitForElementVisible(element);
        String text = element.getText();
        logger.debug("Got text '{}' from element: {}", text, element);
        return text;
    }
    
    /**
     * Get attribute value from element
     * @param element WebElement to get attribute from
     * @param attributeName Attribute name
     * @return Attribute value
     */
    public String getAttribute(WebElement element, String attributeName) {
        waitForElementVisible(element);
        String value = element.getAttribute(attributeName);
        logger.debug("Got attribute '{}' value '{}' from element: {}", attributeName, value, element);
        return value;
    }
    
    /**
     * Check if element is displayed
     * @param element WebElement to check
     * @return true if element is displayed
     */
    public boolean isElementDisplayed(WebElement element) {
        try {
            return element.isDisplayed();
        } catch (NoSuchElementException | StaleElementReferenceException e) {
            logger.debug("Element not displayed: {}", e.getMessage());
            return false;
        }
    }
    
    /**
     * Check if element is enabled
     * @param element WebElement to check
     * @return true if element is enabled
     */
    public boolean isElementEnabled(WebElement element) {
        try {
            return element.isEnabled();
        } catch (NoSuchElementException | StaleElementReferenceException e) {
            logger.debug("Element not enabled: {}", e.getMessage());
            return false;
        }
    }
    
    /**
     * Check if element is selected
     * @param element WebElement to check
     * @return true if element is selected
     */
    public boolean isElementSelected(WebElement element) {
        try {
            return element.isSelected();
        } catch (NoSuchElementException | StaleElementReferenceException e) {
            logger.debug("Element not selected: {}", e.getMessage());
            return false;
        }
    }
    
    /**
     * Scroll to element
     * @param element WebElement to scroll to
     */
    public void scrollToElement(WebElement element) {
        logger.debug("Scrolling to element: {}", element);
        JavascriptExecutor js = (JavascriptExecutor) driver;
        js.executeScript("arguments[0].scrollIntoView(true);", element);
    }
    
    /**
     * Scroll to top of page
     */
    public void scrollToTop() {
        logger.debug("Scrolling to top of page");
        JavascriptExecutor js = (JavascriptExecutor) driver;
        js.executeScript("window.scrollTo(0, 0);");
    }
    
    /**
     * Scroll to bottom of page
     */
    public void scrollToBottom() {
        logger.debug("Scrolling to bottom of page");
        JavascriptExecutor js = (JavascriptExecutor) driver;
        js.executeScript("window.scrollTo(0, document.body.scrollHeight);");
    }
    
    /**
     * Highlight element (for debugging)
     * @param element WebElement to highlight
     */
    public void highlightElement(WebElement element) {
        JavascriptExecutor js = (JavascriptExecutor) driver;
        js.executeScript("arguments[0].style.border='3px solid red'", element);
        try {
            Thread.sleep(1000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        js.executeScript("arguments[0].style.border=''", element);
    }
    
    /**
     * Execute JavaScript
     * @param script JavaScript code
     * @param args Arguments for the script
     * @return Script execution result
     */
    public Object executeJavaScript(String script, Object... args) {
        JavascriptExecutor js = (JavascriptExecutor) driver;
        return js.executeScript(script, args);
    }
    
    /**
     * Switch to frame
     * @param frameElement Frame WebElement
     */
    public void switchToFrame(WebElement frameElement) {
        logger.debug("Switching to frame: {}", frameElement);
        driver.switchTo().frame(frameElement);
    }
    
    /**
     * Switch to frame by index
     * @param index Frame index
     */
    public void switchToFrame(int index) {
        logger.debug("Switching to frame by index: {}", index);
        driver.switchTo().frame(index);
    }
    
    /**
     * Switch to default content
     */
    public void switchToDefaultContent() {
        logger.debug("Switching to default content");
        driver.switchTo().defaultContent();
    }
    
    /**
     * Handle alert - accept
     * @return Alert text
     */
    public String acceptAlert() {
        Alert alert = driver.switchTo().alert();
        String alertText = alert.getText();
        logger.debug("Accepting alert with text: {}", alertText);
        alert.accept();
        return alertText;
    }
    
    /**
     * Handle alert - dismiss
     * @return Alert text
     */
    public String dismissAlert() {
        Alert alert = driver.switchTo().alert();
        String alertText = alert.getText();
        logger.debug("Dismissing alert with text: {}", alertText);
        alert.dismiss();
        return alertText;
    }
    
    /**
     * Send text to alert
     * @param text Text to send
     */
    public void sendTextToAlert(String text) {
        Alert alert = driver.switchTo().alert();
        logger.debug("Sending text '{}' to alert", text);
        alert.sendKeys(text);
        alert.accept();
    }
    
    /**
     * Switch to window by title
     * @param windowTitle Window title
     */
    public void switchToWindowByTitle(String windowTitle) {
        String currentWindow = driver.getWindowHandle();
        for (String windowHandle : driver.getWindowHandles()) {
            driver.switchTo().window(windowHandle);
            if (driver.getTitle().equals(windowTitle)) {
                logger.debug("Switched to window with title: {}", windowTitle);
                return;
            }
        }
        driver.switchTo().window(currentWindow);
        logger.warn("Window with title '{}' not found", windowTitle);
    }
    
    /**
     * Close current window and switch to main window
     */
    public void closeCurrentWindow() {
        String currentWindow = driver.getWindowHandle();
        driver.close();
        
        for (String windowHandle : driver.getWindowHandles()) {
            if (!windowHandle.equals(currentWindow)) {
                driver.switchTo().window(windowHandle);
                logger.debug("Closed current window and switched to main window");
                break;
            }
        }
    }
    
    /**
     * Find element with retry logic
     * @param locator By locator
     * @param maxRetries Maximum number of retries
     * @return WebElement if found
     */
    public WebElement findElementWithRetry(By locator, int maxRetries) {
        for (int i = 0; i < maxRetries; i++) {
            try {
                return driver.findElement(locator);
            } catch (NoSuchElementException e) {
                if (i == maxRetries - 1) {
                    throw e;
                }
                try {
                    Thread.sleep(1000);
                } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                }
            }
        }
        throw new NoSuchElementException("Element not found after " + maxRetries + " retries: " + locator);
    }
    
    /**
     * Find elements with retry logic
     * @param locator By locator
     * @param maxRetries Maximum number of retries
     * @return List of WebElements
     */
    public List<WebElement> findElementsWithRetry(By locator, int maxRetries) {
        for (int i = 0; i < maxRetries; i++) {
            List<WebElement> elements = driver.findElements(locator);
            if (!elements.isEmpty()) {
                return elements;
            }
            if (i < maxRetries - 1) {
                try {
                    Thread.sleep(1000);
                } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                }
            }
        }
        logger.warn("No elements found after {} retries: {}", maxRetries, locator);
        return List.of();
    }
}
