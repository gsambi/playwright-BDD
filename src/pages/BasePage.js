const PlaywrightManager = require('../driver/PlaywrightManager');
const ConfigManager = require('../config/ConfigManager');
const Logger = require('../utils/Logger');

/**
 * Base Page Object Model class for Playwright
 * Provides common functionality for all page objects
 * Implements Page Object Model pattern with Playwright
 */
class BasePage {
  constructor(workerId = 'default', isMobile = false) {
    this.workerId = workerId;
    this.isMobile = isMobile;
    this.playwrightManager = PlaywrightManager.getInstance();
    this.config = ConfigManager.getInstance();
    this.logger = Logger.getInstance();
    
    // Get page instance for this worker
    this.page = this.playwrightManager.getPage(workerId);
    this.context = this.playwrightManager.getContext(workerId);
    
    this.logger.debug(`Initialized page: ${this.constructor.name} for worker: ${workerId}`);
  }

  /**
   * Navigate to specific URL
   * @param {string} url - URL to navigate to
   * @param {Object} options - Navigation options
   */
  async navigateToUrl(url, options = {}) {
    this.logger.info(`Navigating to URL: ${url}`);
    await this.playwrightManager.navigateToUrl(url, this.workerId, options);
    await this.waitForPageLoad();
  }

  /**
   * Navigate to base URL
   */
  async navigateToBaseUrl() {
    await this.navigateToUrl(this.config.getBaseUrl());
  }

  /**
   * Get page title
   * @returns {Promise<string>} Page title
   */
  async getPageTitle() {
    return await this.page.title();
  }

  /**
   * Get current URL
   * @returns {Promise<string>} Current URL
   */
  async getCurrentUrl() {
    return this.page.url();
  }

  /**
   * Refresh the current page
   */
  async refreshPage() {
    this.logger.info('Refreshing page');
    await this.page.reload();
    await this.waitForPageLoad();
  }

  /**
   * Navigate back
   */
  async navigateBack() {
    this.logger.info('Navigating back');
    await this.page.goBack();
    await this.waitForPageLoad();
  }

  /**
   * Navigate forward
   */
  async navigateForward() {
    this.logger.info('Navigating forward');
    await this.page.goForward();
    await this.waitForPageLoad();
  }

  /**
   * Wait for page to load completely
   * @param {string} state - Load state to wait for
   * @param {number} timeout - Timeout in milliseconds
   */
  async waitForPageLoad(state = 'domcontentloaded', timeout = null) {
    timeout = timeout || this.config.getTimeouts().navigation;
    await this.page.waitForLoadState(state, { timeout });
  }

  /**
   * Wait for network idle
   * @param {number} timeout - Timeout in milliseconds
   */
  async waitForNetworkIdle(timeout = null) {
    timeout = timeout || this.config.getTimeouts().navigation;
    await this.page.waitForLoadState('networkidle', { timeout });
  }

  /**
   * Find element by selector
   * @param {string} selector - Element selector
   * @param {Object} options - Locator options
   * @returns {Locator} Playwright Locator
   */
  locate(selector, options = {}) {
    return this.page.locator(selector, options);
  }

  /**
   * Find element by text
   * @param {string} text - Text to search for
   * @param {Object} options - Locator options
   * @returns {Locator} Playwright Locator
   */
  locateByText(text, options = {}) {
    return this.page.getByText(text, options);
  }

  /**
   * Find element by role
   * @param {string} role - ARIA role
   * @param {Object} options - Locator options
   * @returns {Locator} Playwright Locator
   */
  locateByRole(role, options = {}) {
    return this.page.getByRole(role, options);
  }

  /**
   * Find element by label
   * @param {string} label - Label text
   * @param {Object} options - Locator options
   * @returns {Locator} Playwright Locator
   */
  locateByLabel(label, options = {}) {
    return this.page.getByLabel(label, options);
  }

  /**
   * Find element by placeholder
   * @param {string} placeholder - Placeholder text
   * @param {Object} options - Locator options
   * @returns {Locator} Playwright Locator
   */
  locateByPlaceholder(placeholder, options = {}) {
    return this.page.getByPlaceholder(placeholder, options);
  }

  /**
   * Find element by test ID
   * @param {string} testId - Test ID attribute value
   * @returns {Locator} Playwright Locator
   */
  locateByTestId(testId) {
    return this.page.getByTestId(testId);
  }

  /**
   * Wait for element to be visible
   * @param {string|Locator} element - Element selector or locator
   * @param {number} timeout - Timeout in milliseconds
   * @returns {Promise<Locator>} Element locator when visible
   */
  async waitForElementVisible(element, timeout = null) {
    timeout = timeout || this.config.getTimeouts().expect;
    const locator = typeof element === 'string' ? this.locate(element) : element;
    
    await locator.waitFor({ 
      state: 'visible', 
      timeout 
    });
    
    return locator;
  }

  /**
   * Wait for element to be hidden
   * @param {string|Locator} element - Element selector or locator
   * @param {number} timeout - Timeout in milliseconds
   */
  async waitForElementHidden(element, timeout = null) {
    timeout = timeout || this.config.getTimeouts().expect;
    const locator = typeof element === 'string' ? this.locate(element) : element;
    
    await locator.waitFor({ 
      state: 'hidden', 
      timeout 
    });
  }

  /**
   * Wait for element to be attached to DOM
   * @param {string|Locator} element - Element selector or locator
   * @param {number} timeout - Timeout in milliseconds
   */
  async waitForElementAttached(element, timeout = null) {
    timeout = timeout || this.config.getTimeouts().expect;
    const locator = typeof element === 'string' ? this.locate(element) : element;
    
    await locator.waitFor({ 
      state: 'attached', 
      timeout 
    });
  }

  /**
   * Click element
   * @param {string|Locator} element - Element selector or locator
   * @param {Object} options - Click options
   */
  async clickElement(element, options = {}) {
    const locator = typeof element === 'string' ? this.locate(element) : element;
    this.logger.debug(`Clicking element: ${element}`);
    
    await locator.click({
      timeout: this.config.getTimeouts().action,
      ...options
    });
  }

  /**
   * Double click element
   * @param {string|Locator} element - Element selector or locator
   * @param {Object} options - Click options
   */
  async doubleClickElement(element, options = {}) {
    const locator = typeof element === 'string' ? this.locate(element) : element;
    this.logger.debug(`Double clicking element: ${element}`);
    
    await locator.dblclick({
      timeout: this.config.getTimeouts().action,
      ...options
    });
  }

  /**
   * Right click element
   * @param {string|Locator} element - Element selector or locator
   * @param {Object} options - Click options
   */
  async rightClickElement(element, options = {}) {
    const locator = typeof element === 'string' ? this.locate(element) : element;
    this.logger.debug(`Right clicking element: ${element}`);
    
    await locator.click({
      button: 'right',
      timeout: this.config.getTimeouts().action,
      ...options
    });
  }

  /**
   * Fill text in element
   * @param {string|Locator} element - Element selector or locator
   * @param {string} text - Text to fill
   * @param {Object} options - Fill options
   */
  async fillText(element, text, options = {}) {
    const locator = typeof element === 'string' ? this.locate(element) : element;
    this.logger.debug(`Filling text '${text}' in element: ${element}`);
    
    await locator.fill(text, {
      timeout: this.config.getTimeouts().action,
      ...options
    });
  }

  /**
   * Type text in element (character by character)
   * @param {string|Locator} element - Element selector or locator
   * @param {string} text - Text to type
   * @param {Object} options - Type options
   */
  async typeText(element, text, options = {}) {
    const locator = typeof element === 'string' ? this.locate(element) : element;
    this.logger.debug(`Typing text '${text}' in element: ${element}`);
    
    await locator.type(text, {
      timeout: this.config.getTimeouts().action,
      ...options
    });
  }

  /**
   * Clear element content
   * @param {string|Locator} element - Element selector or locator
   */
  async clearElement(element) {
    const locator = typeof element === 'string' ? this.locate(element) : element;
    this.logger.debug(`Clearing element: ${element}`);
    
    await locator.clear({
      timeout: this.config.getTimeouts().action
    });
  }

  /**
   * Get element text content
   * @param {string|Locator} element - Element selector or locator
   * @param {Object} options - Text options
   * @returns {Promise<string>} Element text
   */
  async getElementText(element, options = {}) {
    const locator = typeof element === 'string' ? this.locate(element) : element;
    
    return await locator.textContent({
      timeout: this.config.getTimeouts().action,
      ...options
    });
  }

  /**
   * Get element inner text
   * @param {string|Locator} element - Element selector or locator
   * @param {Object} options - Text options
   * @returns {Promise<string>} Element inner text
   */
  async getElementInnerText(element, options = {}) {
    const locator = typeof element === 'string' ? this.locate(element) : element;
    
    return await locator.innerText({
      timeout: this.config.getTimeouts().action,
      ...options
    });
  }

  /**
   * Get element attribute value
   * @param {string|Locator} element - Element selector or locator
   * @param {string} attributeName - Attribute name
   * @returns {Promise<string>} Attribute value
   */
  async getElementAttribute(element, attributeName) {
    const locator = typeof element === 'string' ? this.locate(element) : element;
    
    return await locator.getAttribute(attributeName, {
      timeout: this.config.getTimeouts().action
    });
  }

  /**
   * Get element input value
   * @param {string|Locator} element - Element selector or locator
   * @returns {Promise<string>} Input value
   */
  async getElementValue(element) {
    const locator = typeof element === 'string' ? this.locate(element) : element;
    
    return await locator.inputValue({
      timeout: this.config.getTimeouts().action
    });
  }

  /**
   * Check if element is visible
   * @param {string|Locator} element - Element selector or locator
   * @param {Object} options - Check options
   * @returns {Promise<boolean>} True if element is visible
   */
  async isElementVisible(element, options = {}) {
    try {
      const locator = typeof element === 'string' ? this.locate(element) : element;
      
      return await locator.isVisible({
        timeout: options.timeout || 5000
      });
    } catch (error) {
      this.logger.debug(`Element not visible: ${error.message}`);
      return false;
    }
  }

  /**
   * Check if element is enabled
   * @param {string|Locator} element - Element selector or locator
   * @param {Object} options - Check options
   * @returns {Promise<boolean>} True if element is enabled
   */
  async isElementEnabled(element, options = {}) {
    try {
      const locator = typeof element === 'string' ? this.locate(element) : element;
      
      return await locator.isEnabled({
        timeout: options.timeout || 5000
      });
    } catch (error) {
      this.logger.debug(`Element not enabled: ${error.message}`);
      return false;
    }
  }

  /**
   * Check if element is checked (for checkboxes/radio buttons)
   * @param {string|Locator} element - Element selector or locator
   * @returns {Promise<boolean>} True if element is checked
   */
  async isElementChecked(element) {
    const locator = typeof element === 'string' ? this.locate(element) : element;
    
    return await locator.isChecked({
      timeout: this.config.getTimeouts().action
    });
  }

  /**
   * Check checkbox or radio button
   * @param {string|Locator} element - Element selector or locator
   * @param {Object} options - Check options
   */
  async checkElement(element, options = {}) {
    const locator = typeof element === 'string' ? this.locate(element) : element;
    this.logger.debug(`Checking element: ${element}`);
    
    await locator.check({
      timeout: this.config.getTimeouts().action,
      ...options
    });
  }

  /**
   * Uncheck checkbox or radio button
   * @param {string|Locator} element - Element selector or locator
   * @param {Object} options - Uncheck options
   */
  async uncheckElement(element, options = {}) {
    const locator = typeof element === 'string' ? this.locate(element) : element;
    this.logger.debug(`Unchecking element: ${element}`);
    
    await locator.uncheck({
      timeout: this.config.getTimeouts().action,
      ...options
    });
  }

  /**
   * Select option in dropdown
   * @param {string|Locator} element - Element selector or locator
   * @param {string|Array} values - Values to select
   * @param {Object} options - Select options
   */
  async selectOption(element, values, options = {}) {
    const locator = typeof element === 'string' ? this.locate(element) : element;
    this.logger.debug(`Selecting option '${values}' in element: ${element}`);
    
    await locator.selectOption(values, {
      timeout: this.config.getTimeouts().action,
      ...options
    });
  }

  /**
   * Hover over element
   * @param {string|Locator} element - Element selector or locator
   * @param {Object} options - Hover options
   */
  async hoverElement(element, options = {}) {
    const locator = typeof element === 'string' ? this.locate(element) : element;
    this.logger.debug(`Hovering over element: ${element}`);
    
    await locator.hover({
      timeout: this.config.getTimeouts().action,
      ...options
    });
  }

  /**
   * Focus on element
   * @param {string|Locator} element - Element selector or locator
   */
  async focusElement(element) {
    const locator = typeof element === 'string' ? this.locate(element) : element;
    this.logger.debug(`Focusing on element: ${element}`);
    
    await locator.focus({
      timeout: this.config.getTimeouts().action
    });
  }

  /**
   * Scroll element into view
   * @param {string|Locator} element - Element selector or locator
   * @param {Object} options - Scroll options
   */
  async scrollToElement(element, options = {}) {
    const locator = typeof element === 'string' ? this.locate(element) : element;
    this.logger.debug(`Scrolling to element: ${element}`);
    
    await locator.scrollIntoViewIfNeeded({
      timeout: this.config.getTimeouts().action,
      ...options
    });
  }

  /**
   * Scroll to top of page
   */
  async scrollToTop() {
    this.logger.debug('Scrolling to top of page');
    await this.page.evaluate(() => window.scrollTo(0, 0));
  }

  /**
   * Scroll to bottom of page
   */
  async scrollToBottom() {
    this.logger.debug('Scrolling to bottom of page');
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }

  /**
   * Press keyboard key
   * @param {string} key - Key to press
   * @param {Object} options - Key press options
   */
  async pressKey(key, options = {}) {
    this.logger.debug(`Pressing key: ${key}`);
    await this.page.keyboard.press(key, options);
  }

  /**
   * Type text using keyboard
   * @param {string} text - Text to type
   * @param {Object} options - Type options
   */
  async typeKeyboard(text, options = {}) {
    this.logger.debug(`Typing with keyboard: ${text}`);
    await this.page.keyboard.type(text, options);
  }

  /**
   * Execute JavaScript in page
   * @param {string|Function} script - JavaScript code or function
   * @param {Array} args - Arguments for the script
   * @returns {Promise<*>} Script execution result
   */
  async executeScript(script, ...args) {
    return await this.page.evaluate(script, ...args);
  }

  /**
   * Take screenshot of the page
   * @param {Object} options - Screenshot options
   * @returns {Promise<Buffer>} Screenshot buffer
   */
  async takeScreenshot(options = {}) {
    return await this.playwrightManager.takeScreenshot(this.workerId, options);
  }

  /**
   * Wait for timeout
   * @param {number} timeout - Timeout in milliseconds
   */
  async waitForTimeout(timeout) {
    await this.page.waitForTimeout(timeout);
  }

  /**
   * Wait for function to return truthy value
   * @param {Function} fn - Function to evaluate
   * @param {*} arg - Argument for the function
   * @param {Object} options - Wait options
   */
  async waitForFunction(fn, arg, options = {}) {
    return await this.page.waitForFunction(fn, arg, {
      timeout: this.config.getTimeouts().expect,
      ...options
    });
  }

  /**
   * Get all elements matching selector
   * @param {string} selector - Element selector
   * @returns {Promise<Array>} Array of locators
   */
  async getAllElements(selector) {
    return await this.page.locator(selector).all();
  }

  /**
   * Get count of elements matching selector
   * @param {string} selector - Element selector
   * @returns {Promise<number>} Count of elements
   */
  async getElementCount(selector) {
    return await this.page.locator(selector).count();
  }

  /**
   * Handle JavaScript dialogs (alert, confirm, prompt)
   * @param {string} action - Action to take ('accept' or 'dismiss')
   * @param {string} promptText - Text to enter in prompt dialog
   */
  async handleDialog(action = 'accept', promptText = '') {
    this.page.on('dialog', async dialog => {
      this.logger.info(`Handling dialog: ${dialog.message()}`);
      
      if (action === 'accept') {
        await dialog.accept(promptText);
      } else {
        await dialog.dismiss();
      }
    });
  }

  /**
   * Set extra HTTP headers
   * @param {Object} headers - Headers object
   */
  async setExtraHTTPHeaders(headers) {
    await this.page.setExtraHTTPHeaders(headers);
  }

  /**
   * Set viewport size
   * @param {Object} viewport - Viewport size {width, height}
   */
  async setViewportSize(viewport) {
    await this.page.setViewportSize(viewport);
  }

  /**
   * Get page content
   * @returns {Promise<string>} Page HTML content
   */
  async getPageContent() {
    return await this.page.content();
  }

  /**
   * Reload page
   * @param {Object} options - Reload options
   */
  async reloadPage(options = {}) {
    await this.page.reload(options);
    await this.waitForPageLoad();
  }
}

module.exports = BasePage;
