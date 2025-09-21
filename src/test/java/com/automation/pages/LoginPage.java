package com.automation.pages;

import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.testng.Assert;

/**
 * Login Page Object Model class
 * Handles both web and mobile login functionality
 */
public class LoginPage extends BasePage {
    
    // Web Elements
    @FindBy(id = "username")
    private WebElement usernameField;
    
    @FindBy(id = "password")
    private WebElement passwordField;
    
    @FindBy(id = "loginButton")
    private WebElement loginButton;
    
    @FindBy(id = "rememberMe")
    private WebElement rememberMeCheckbox;
    
    @FindBy(linkText = "Forgot Password?")
    private WebElement forgotPasswordLink;
    
    @FindBy(id = "errorMessage")
    private WebElement errorMessage;
    
    @FindBy(className = "login-form")
    private WebElement loginForm;
    
    @FindBy(className = "success-message")
    private WebElement successMessage;
    
    // Mobile-specific elements (can be same IDs but different behavior)
    @FindBy(id = "mobileLoginButton")
    private WebElement mobileLoginButton;
    
    @FindBy(className = "mobile-error")
    private WebElement mobileErrorMessage;
    
    public LoginPage() {
        super();
    }
    
    /**
     * Navigate to login page
     */
    public void navigateToLoginPage() {
        String loginUrl = config.getBaseUrl() + "/login";
        navigateToUrl(loginUrl);
        waitForPageLoad();
    }
    
    /**
     * Check if login page is displayed
     * @return true if login page is displayed
     */
    public boolean isLoginPageDisplayed() {
        try {
            return waitForElementVisible(loginForm) != null && 
                   isElementDisplayed(usernameField) && 
                   isElementDisplayed(passwordField);
        } catch (Exception e) {
            logger.warn("Login page not displayed: {}", e.getMessage());
            return false;
        }
    }
    
    /**
     * Enter username
     * @param username Username to enter
     */
    public void enterUsername(String username) {
        waitForElementVisible(usernameField);
        sendText(usernameField, username);
        logger.info("Entered username: {}", username);
    }
    
    /**
     * Enter password
     * @param password Password to enter
     */
    public void enterPassword(String password) {
        waitForElementVisible(passwordField);
        sendText(passwordField, password);
        logger.info("Entered password");
    }
    
    /**
     * Click login button
     */
    public void clickLoginButton() {
        waitForElementClickable(loginButton);
        clickElement(loginButton);
        logger.info("Clicked login button");
        
        // Wait for page transition
        waitForPageLoad();
    }
    
    /**
     * Tap login button (mobile)
     */
    public void tapLoginButton() {
        if (isElementDisplayed(mobileLoginButton)) {
            waitForElementClickable(mobileLoginButton);
            clickElement(mobileLoginButton);
        } else {
            clickLoginButton(); // Fallback to regular login button
        }
        logger.info("Tapped mobile login button");
    }
    
    /**
     * Check remember me checkbox
     */
    public void checkRememberMe() {
        if (isElementDisplayed(rememberMeCheckbox) && !isElementSelected(rememberMeCheckbox)) {
            clickElement(rememberMeCheckbox);
            logger.info("Checked remember me checkbox");
        }
    }
    
    /**
     * Click forgot password link
     */
    public void clickForgotPasswordLink() {
        waitForElementClickable(forgotPasswordLink);
        clickElement(forgotPasswordLink);
        logger.info("Clicked forgot password link");
    }
    
    /**
     * Check if error message is displayed
     * @return true if error message is displayed
     */
    public boolean isErrorMessageDisplayed() {
        try {
            return isElementDisplayed(errorMessage) || isElementDisplayed(mobileErrorMessage);
        } catch (Exception e) {
            return false;
        }
    }
    
    /**
     * Get error message text
     * @return Error message text
     */
    public String getErrorMessage() {
        if (isElementDisplayed(errorMessage)) {
            return getText(errorMessage);
        } else if (isElementDisplayed(mobileErrorMessage)) {
            return getText(mobileErrorMessage);
        }
        return "";
    }
    
    /**
     * Check if login was successful
     * @return true if login was successful
     */
    public boolean isLoginSuccessful() {
        try {
            // Check if we're redirected away from login page
            String currentUrl = getCurrentUrl();
            return !currentUrl.contains("/login") || isElementDisplayed(successMessage);
        } catch (Exception e) {
            logger.warn("Error checking login success: {}", e.getMessage());
            return false;
        }
    }
    
    /**
     * Check if mobile login was successful
     * @return true if mobile login was successful
     */
    public boolean isMobileLoginSuccessful() {
        // Similar to web login success but may have different indicators
        return isLoginSuccessful();
    }
    
    /**
     * Check if credentials are remembered
     * @return true if credentials are remembered
     */
    public boolean areCredentialsRemembered() {
        // This would typically check localStorage, cookies, or form values
        // For now, return true if remember me was checked
        try {
            return isElementSelected(rememberMeCheckbox);
        } catch (Exception e) {
            return false;
        }
    }
    
    /**
     * Check if password reset page is displayed
     * @return true if password reset page is displayed
     */
    public boolean isPasswordResetPageDisplayed() {
        String currentUrl = getCurrentUrl();
        return currentUrl.contains("/password-reset") || currentUrl.contains("/forgot-password");
    }
    
    /**
     * Check if password reset form is displayed
     * @return true if password reset form is displayed
     */
    public boolean isPasswordResetFormDisplayed() {
        try {
            // Look for common password reset form elements
            return driver.getPageSource().contains("reset") || 
                   driver.getPageSource().contains("email") ||
                   getCurrentUrl().contains("reset");
        } catch (Exception e) {
            return false;
        }
    }
    
    /**
     * Check if account is locked
     * @return true if account is locked
     */
    public boolean isAccountLocked() {
        String errorText = getErrorMessage().toLowerCase();
        return errorText.contains("locked") || errorText.contains("suspended") || 
               errorText.contains("temporarily disabled");
    }
    
    /**
     * Check if account locked message is displayed
     * @return true if account locked message is displayed
     */
    public boolean isAccountLockedMessageDisplayed() {
        return isAccountLocked() && isErrorMessageDisplayed();
    }
    
    /**
     * Perform complete login with username and password
     * @param username Username
     * @param password Password
     */
    public void login(String username, String password) {
        enterUsername(username);
        enterPassword(password);
        clickLoginButton();
    }
    
    /**
     * Perform complete login with remember me option
     * @param username Username
     * @param password Password
     * @param rememberMe Remember me option
     */
    public void login(String username, String password, boolean rememberMe) {
        enterUsername(username);
        enterPassword(password);
        if (rememberMe) {
            checkRememberMe();
        }
        clickLoginButton();
    }
    
    /**
     * Clear login form
     */
    public void clearLoginForm() {
        if (isElementDisplayed(usernameField)) {
            usernameField.clear();
        }
        if (isElementDisplayed(passwordField)) {
            passwordField.clear();
        }
        logger.info("Cleared login form");
    }
    
    /**
     * Get current username value
     * @return Username field value
     */
    public String getCurrentUsername() {
        return getAttribute(usernameField, "value");
    }
    
    /**
     * Check if login button is enabled
     * @return true if login button is enabled
     */
    public boolean isLoginButtonEnabled() {
        return isElementEnabled(loginButton);
    }
}
