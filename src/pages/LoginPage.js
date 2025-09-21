const BasePage = require('./BasePage');

/**
 * Login Page Object Model class for Playwright
 * Handles both web and mobile login functionality
 */
class LoginPage extends BasePage {
  
  constructor(workerId = 'default', isMobile = false) {
    super(workerId, isMobile);
    
    // Page elements using modern selectors
    this.selectors = {
      // Primary selectors (prefer test-id, then role, then fallback)
      usernameField: '[data-testid="username"], [name="username"], #username, input[type="email"]',
      passwordField: '[data-testid="password"], [name="password"], #password, input[type="password"]',
      loginButton: '[data-testid="login-button"], [role="button"][aria-label*="login"], button[type="submit"], #loginButton',
      rememberMeCheckbox: '[data-testid="remember-me"], [name="rememberMe"], #rememberMe',
      forgotPasswordLink: '[data-testid="forgot-password"], a[href*="forgot"], a[href*="reset"]',
      errorMessage: '[data-testid="error-message"], .error-message, .alert-error, #errorMessage',
      successMessage: '[data-testid="success-message"], .success-message, .alert-success',
      loginForm: '[data-testid="login-form"], form[action*="login"], .login-form, #loginForm',
      
      // Mobile specific selectors
      mobileLoginButton: '[data-testid="mobile-login"], .mobile-login-btn',
      mobileErrorMessage: '[data-testid="mobile-error"], .mobile-error'
    };
  }

  /**
   * Navigate to login page
   * @param {string} loginPath - Login page path (default: '/login')
   */
  async navigateToLoginPage(loginPath = '/login') {
    const loginUrl = this.config.getBaseUrl() + loginPath;
    await this.navigateToUrl(loginUrl);
    await this.waitForPageLoad();
  }

  /**
   * Check if login page is displayed
   * @returns {Promise<boolean>} True if login page is displayed
   */
  async isLoginPageDisplayed() {
    try {
      // Check for login form and required fields
      const formVisible = await this.isElementVisible(this.selectors.loginForm, { timeout: 5000 });
      const usernameVisible = await this.isElementVisible(this.selectors.usernameField, { timeout: 5000 });
      const passwordVisible = await this.isElementVisible(this.selectors.passwordField, { timeout: 5000 });
      
      return formVisible && usernameVisible && passwordVisible;
    } catch (error) {
      this.logger.warn(`Login page not displayed: ${error.message}`);
      return false;
    }
  }

  /**
   * Enter username
   * @param {string} username - Username to enter
   */
  async enterUsername(username) {
    await this.waitForElementVisible(this.selectors.usernameField);
    await this.fillText(this.selectors.usernameField, username);
    this.logger.info(`Entered username: ${username}`);
  }

  /**
   * Enter password
   * @param {string} password - Password to enter
   */
  async enterPassword(password) {
    await this.waitForElementVisible(this.selectors.passwordField);
    await this.fillText(this.selectors.passwordField, password);
    this.logger.info('Entered password');
  }

  /**
   * Clear username field
   */
  async clearUsername() {
    await this.clearElement(this.selectors.usernameField);
    this.logger.info('Cleared username field');
  }

  /**
   * Clear password field
   */
  async clearPassword() {
    await this.clearElement(this.selectors.passwordField);
    this.logger.info('Cleared password field');
  }

  /**
   * Click login button
   */
  async clickLoginButton() {
    await this.waitForElementVisible(this.selectors.loginButton);
    await this.clickElement(this.selectors.loginButton);
    this.logger.info('Clicked login button');
    
    // Wait for page transition
    await this.waitForPageLoad();
  }

  /**
   * Tap login button (mobile)
   */
  async tapLoginButton() {
    // Try mobile-specific button first, then fallback to regular button
    const mobileButtonVisible = await this.isElementVisible(this.selectors.mobileLoginButton, { timeout: 2000 });
    
    if (mobileButtonVisible) {
      await this.clickElement(this.selectors.mobileLoginButton);
      this.logger.info('Tapped mobile login button');
    } else {
      await this.clickLoginButton(); // Fallback to regular login button
    }
  }

  /**
   * Check remember me checkbox
   */
  async checkRememberMe() {
    const checkboxVisible = await this.isElementVisible(this.selectors.rememberMeCheckbox, { timeout: 5000 });
    
    if (checkboxVisible) {
      const isChecked = await this.isElementChecked(this.selectors.rememberMeCheckbox);
      if (!isChecked) {
        await this.checkElement(this.selectors.rememberMeCheckbox);
        this.logger.info('Checked remember me checkbox');
      }
    } else {
      this.logger.warn('Remember me checkbox not found');
    }
  }

  /**
   * Uncheck remember me checkbox
   */
  async uncheckRememberMe() {
    const checkboxVisible = await this.isElementVisible(this.selectors.rememberMeCheckbox, { timeout: 5000 });
    
    if (checkboxVisible) {
      const isChecked = await this.isElementChecked(this.selectors.rememberMeCheckbox);
      if (isChecked) {
        await this.uncheckElement(this.selectors.rememberMeCheckbox);
        this.logger.info('Unchecked remember me checkbox');
      }
    }
  }

  /**
   * Click forgot password link
   */
  async clickForgotPasswordLink() {
    await this.waitForElementVisible(this.selectors.forgotPasswordLink);
    await this.clickElement(this.selectors.forgotPasswordLink);
    this.logger.info('Clicked forgot password link');
    await this.waitForPageLoad();
  }

  /**
   * Check if error message is displayed
   * @returns {Promise<boolean>} True if error message is displayed
   */
  async isErrorMessageDisplayed() {
    try {
      const webErrorVisible = await this.isElementVisible(this.selectors.errorMessage, { timeout: 5000 });
      const mobileErrorVisible = await this.isElementVisible(this.selectors.mobileErrorMessage, { timeout: 2000 });
      
      return webErrorVisible || mobileErrorVisible;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get error message text
   * @returns {Promise<string>} Error message text
   */
  async getErrorMessage() {
    // Try web error message first
    const webErrorVisible = await this.isElementVisible(this.selectors.errorMessage, { timeout: 5000 });
    if (webErrorVisible) {
      return await this.getElementText(this.selectors.errorMessage);
    }
    
    // Try mobile error message
    const mobileErrorVisible = await this.isElementVisible(this.selectors.mobileErrorMessage, { timeout: 2000 });
    if (mobileErrorVisible) {
      return await this.getElementText(this.selectors.mobileErrorMessage);
    }
    
    return '';
  }

  /**
   * Check if success message is displayed
   * @returns {Promise<boolean>} True if success message is displayed
   */
  async isSuccessMessageDisplayed() {
    try {
      return await this.isElementVisible(this.selectors.successMessage, { timeout: 5000 });
    } catch (error) {
      return false;
    }
  }

  /**
   * Get success message text
   * @returns {Promise<string>} Success message text
   */
  async getSuccessMessage() {
    const successVisible = await this.isElementVisible(this.selectors.successMessage, { timeout: 5000 });
    if (successVisible) {
      return await this.getElementText(this.selectors.successMessage);
    }
    return '';
  }

  /**
   * Check if login was successful
   * @returns {Promise<boolean>} True if login was successful
   */
  async isLoginSuccessful() {
    try {
      // Method 1: Check if we're redirected away from login page
      const currentUrl = await this.getCurrentUrl();
      const notOnLoginPage = !currentUrl.includes('/login');
      
      // Method 2: Check for success message
      const successMessageVisible = await this.isSuccessMessageDisplayed();
      
      // Method 3: Check if login form is no longer visible
      const loginFormHidden = !(await this.isElementVisible(this.selectors.loginForm, { timeout: 3000 }));
      
      return notOnLoginPage || successMessageVisible || loginFormHidden;
    } catch (error) {
      this.logger.warn(`Error checking login success: ${error.message}`);
      return false;
    }
  }

  /**
   * Check if mobile login was successful
   * @returns {Promise<boolean>} True if mobile login was successful
   */
  async isMobileLoginSuccessful() {
    // Similar to web login success but may have different indicators
    return await this.isLoginSuccessful();
  }

  /**
   * Check if credentials are remembered
   * @returns {Promise<boolean>} True if credentials are remembered
   */
  async areCredentialsRemembered() {
    try {
      // Check if remember me checkbox was checked
      const checkboxVisible = await this.isElementVisible(this.selectors.rememberMeCheckbox, { timeout: 3000 });
      if (checkboxVisible) {
        return await this.isElementChecked(this.selectors.rememberMeCheckbox);
      }
      
      // Alternative: Check localStorage or cookies via JavaScript
      const rememberMeData = await this.executeScript(() => {
        return localStorage.getItem('rememberMe') || 
               document.cookie.includes('rememberMe') ||
               sessionStorage.getItem('rememberMe');
      });
      
      return !!rememberMeData;
    } catch (error) {
      this.logger.warn(`Error checking remembered credentials: ${error.message}`);
      return false;
    }
  }

  /**
   * Check if password reset page is displayed
   * @returns {Promise<boolean>} True if password reset page is displayed
   */
  async isPasswordResetPageDisplayed() {
    const currentUrl = await this.getCurrentUrl();
    return currentUrl.includes('/password-reset') || 
           currentUrl.includes('/forgot-password') || 
           currentUrl.includes('/reset');
  }

  /**
   * Check if password reset form is displayed
   * @returns {Promise<boolean>} True if password reset form is displayed
   */
  async isPasswordResetFormDisplayed() {
    try {
      // Look for common password reset form elements
      const resetFormSelectors = [
        '[data-testid="reset-form"]',
        'form[action*="reset"]',
        '.password-reset-form',
        'form:has(input[type="email"]):has(button[type="submit"])'
      ];
      
      for (const selector of resetFormSelectors) {
        const isVisible = await this.isElementVisible(selector, { timeout: 3000 });
        if (isVisible) {
          return true;
        }
      }
      
      // Check page content for reset-related text
      const pageContent = await this.getPageContent();
      return pageContent.toLowerCase().includes('reset') && 
             pageContent.toLowerCase().includes('email');
    } catch (error) {
      return false;
    }
  }

  /**
   * Check if account is locked
   * @returns {Promise<boolean>} True if account is locked
   */
  async isAccountLocked() {
    const errorText = (await this.getErrorMessage()).toLowerCase();
    return errorText.includes('locked') || 
           errorText.includes('suspended') || 
           errorText.includes('temporarily disabled') ||
           errorText.includes('blocked');
  }

  /**
   * Check if account locked message is displayed
   * @returns {Promise<boolean>} True if account locked message is displayed
   */
  async isAccountLockedMessageDisplayed() {
    return await this.isAccountLocked() && await this.isErrorMessageDisplayed();
  }

  /**
   * Perform complete login with username and password
   * @param {string} username - Username
   * @param {string} password - Password
   */
  async login(username, password) {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickLoginButton();
  }

  /**
   * Perform complete login with remember me option
   * @param {string} username - Username
   * @param {string} password - Password
   * @param {boolean} rememberMe - Remember me option
   */
  async loginWithRememberMe(username, password, rememberMe = false) {
    await this.enterUsername(username);
    await this.enterPassword(password);
    
    if (rememberMe) {
      await this.checkRememberMe();
    }
    
    await this.clickLoginButton();
  }

  /**
   * Clear login form
   */
  async clearLoginForm() {
    await this.clearUsername();
    await this.clearPassword();
    this.logger.info('Cleared login form');
  }

  /**
   * Get current username value
   * @returns {Promise<string>} Username field value
   */
  async getCurrentUsername() {
    return await this.getElementValue(this.selectors.usernameField);
  }

  /**
   * Get current password value
   * @returns {Promise<string>} Password field value
   */
  async getCurrentPassword() {
    return await this.getElementValue(this.selectors.passwordField);
  }

  /**
   * Check if login button is enabled
   * @returns {Promise<boolean>} True if login button is enabled
   */
  async isLoginButtonEnabled() {
    return await this.isElementEnabled(this.selectors.loginButton);
  }

  /**
   * Wait for login form to be ready
   * @param {number} timeout - Timeout in milliseconds
   */
  async waitForLoginFormReady(timeout = null) {
    timeout = timeout || this.config.getTimeouts().expect;
    
    await this.waitForElementVisible(this.selectors.loginForm, timeout);
    await this.waitForElementVisible(this.selectors.usernameField, timeout);
    await this.waitForElementVisible(this.selectors.passwordField, timeout);
    await this.waitForElementVisible(this.selectors.loginButton, timeout);
    
    this.logger.info('Login form is ready');
  }

  /**
   * Submit login form using keyboard (Enter key)
   */
  async submitLoginWithEnter() {
    // Focus on password field and press Enter
    await this.focusElement(this.selectors.passwordField);
    await this.pressKey('Enter');
    this.logger.info('Submitted login form with Enter key');
    await this.waitForPageLoad();
  }

  /**
   * Login with keyboard navigation
   * @param {string} username - Username
   * @param {string} password - Password
   */
  async loginWithKeyboard(username, password) {
    // Tab to username field and enter username
    await this.focusElement(this.selectors.usernameField);
    await this.typeText(this.selectors.usernameField, username);
    
    // Tab to password field and enter password
    await this.pressKey('Tab');
    await this.typeText(this.selectors.passwordField, password);
    
    // Submit with Enter
    await this.pressKey('Enter');
    this.logger.info('Performed login with keyboard navigation');
    await this.waitForPageLoad();
  }

  /**
   * Check for CAPTCHA presence
   * @returns {Promise<boolean>} True if CAPTCHA is present
   */
  async isCaptchaPresent() {
    const captchaSelectors = [
      '[data-testid="captcha"]',
      '.captcha',
      '#captcha',
      'iframe[src*="recaptcha"]',
      '.g-recaptcha'
    ];
    
    for (const selector of captchaSelectors) {
      const isVisible = await this.isElementVisible(selector, { timeout: 2000 });
      if (isVisible) {
        this.logger.info('CAPTCHA detected on login page');
        return true;
      }
    }
    
    return false;
  }

  /**
   * Get validation errors for form fields
   * @returns {Promise<Object>} Object with field validation errors
   */
  async getFieldValidationErrors() {
    const errors = {};
    
    // Check username field validation
    try {
      const usernameError = await this.getElementAttribute(this.selectors.usernameField, 'aria-describedby');
      if (usernameError) {
        const errorText = await this.getElementText(`#${usernameError}`);
        errors.username = errorText;
      }
    } catch (error) {
      // No username validation error
    }
    
    // Check password field validation
    try {
      const passwordError = await this.getElementAttribute(this.selectors.passwordField, 'aria-describedby');
      if (passwordError) {
        const errorText = await this.getElementText(`#${passwordError}`);
        errors.password = errorText;
      }
    } catch (error) {
      // No password validation error
    }
    
    return errors;
  }
}

module.exports = LoginPage;
