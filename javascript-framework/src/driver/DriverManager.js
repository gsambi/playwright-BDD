const { Builder, By, until, Capabilities } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const firefox = require('selenium-webdriver/firefox');
const edge = require('selenium-webdriver/edge');
const safari = require('selenium-webdriver/safari');
const ConfigManager = require('../config/ConfigManager');
const Logger = require('../utils/Logger');

/**
 * Thread-safe WebDriver Manager for JavaScript
 * Handles WebDriver instances for parallel execution
 * Supports cross-browser testing and grid execution
 */
class DriverManager {
  constructor() {
    this.drivers = new Map(); // Store drivers per worker/thread
    this.config = ConfigManager.getInstance();
    this.logger = Logger.getInstance();
  }

  /**
   * Get singleton instance
   * @returns {DriverManager} DriverManager instance
   */
  static getInstance() {
    if (!DriverManager.instance) {
      DriverManager.instance = new DriverManager();
    }
    return DriverManager.instance;
  }

  /**
   * Initialize WebDriver for current worker
   * @param {string} browserName - Browser name (chrome, firefox, edge, safari)
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<WebDriver>} WebDriver instance
   */
  async initializeDriver(browserName = null, workerId = 'default') {
    browserName = browserName || this.config.getBrowser();
    
    this.logger.info(`Initializing ${browserName} driver for worker: ${workerId}`);
    
    try {
      const driver = await this.createDriver(browserName);
      await this.setupDriver(driver);
      
      this.drivers.set(workerId, driver);
      this.logger.info(`Driver initialized successfully for worker: ${workerId}`);
      
      return driver;
    } catch (error) {
      this.logger.error(`Failed to initialize driver for worker ${workerId}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get WebDriver instance for current worker
   * @param {string} workerId - Worker/thread identifier
   * @returns {WebDriver} WebDriver instance
   */
  getDriver(workerId = 'default') {
    const driver = this.drivers.get(workerId);
    if (!driver) {
      this.logger.warn(`No driver found for worker: ${workerId}. Initializing default driver.`);
      return this.initializeDriver(this.config.getBrowser(), workerId);
    }
    return driver;
  }

  /**
   * Create WebDriver based on browser name
   * @param {string} browserName - Browser name
   * @returns {Promise<WebDriver>} WebDriver instance
   */
  async createDriver(browserName) {
    browserName = browserName.toLowerCase().trim();
    
    if (this.config.isGridEnabled()) {
      return this.createRemoteDriver(browserName);
    }
    
    switch (browserName) {
      case 'chrome':
        return this.createChromeDriver();
      case 'firefox':
        return this.createFirefoxDriver();
      case 'edge':
        return this.createEdgeDriver();
      case 'safari':
        return this.createSafariDriver();
      default:
        this.logger.warn(`Browser '${browserName}' not supported. Using Chrome as default.`);
        return this.createChromeDriver();
    }
  }

  /**
   * Create Chrome WebDriver
   * @returns {Promise<WebDriver>} Chrome WebDriver instance
   */
  async createChromeDriver() {
    const options = new chrome.Options();
    
    // Add standard options
    options.addArguments('--disable-notifications');
    options.addArguments('--disable-popup-blocking');
    options.addArguments('--disable-dev-shm-usage');
    options.addArguments('--no-sandbox');
    options.addArguments('--disable-extensions');
    options.addArguments('--disable-gpu');
    options.addArguments('--remote-allow-origins=*');
    
    // Add custom options from config
    const customOptions = this.config.getBrowserOptions('chrome');
    customOptions.forEach(option => options.addArguments(option));
    
    // Headless mode
    if (this.config.isHeadless()) {
      options.addArguments('--headless=new');
    }
    
    // Incognito mode
    if (this.config.get('browser.incognito', false)) {
      options.addArguments('--incognito');
    }
    
    // Performance optimizations for parallel execution
    options.addArguments('--disable-logging');
    options.addArguments('--disable-background-timer-throttling');
    options.addArguments('--disable-backgrounding-occluded-windows');
    options.addArguments('--disable-renderer-backgrounding');
    
    const service = new chrome.ServiceBuilder();
    
    return new Builder()
      .forBrowser('chrome')
      .setChromeOptions(options)
      .setChromeService(service)
      .build();
  }

  /**
   * Create Firefox WebDriver
   * @returns {Promise<WebDriver>} Firefox WebDriver instance
   */
  async createFirefoxDriver() {
    const options = new firefox.Options();
    
    // Add standard preferences
    options.setPreference('dom.webnotifications.enabled', false);
    options.setPreference('media.navigator.permission.disabled', true);
    
    // Add custom options from config
    const customOptions = this.config.getBrowserOptions('firefox');
    customOptions.forEach(option => options.addArguments(option));
    
    // Headless mode
    if (this.config.isHeadless()) {
      options.addArguments('--headless');
    }
    
    const service = new firefox.ServiceBuilder();
    
    return new Builder()
      .forBrowser('firefox')
      .setFirefoxOptions(options)
      .setFirefoxService(service)
      .build();
  }

  /**
   * Create Edge WebDriver
   * @returns {Promise<WebDriver>} Edge WebDriver instance
   */
  async createEdgeDriver() {
    const options = new edge.Options();
    
    // Add standard options
    options.addArguments('--disable-notifications');
    options.addArguments('--disable-popup-blocking');
    options.addArguments('--disable-dev-shm-usage');
    options.addArguments('--no-sandbox');
    
    // Add custom options from config
    const customOptions = this.config.getBrowserOptions('edge');
    customOptions.forEach(option => options.addArguments(option));
    
    // Headless mode
    if (this.config.isHeadless()) {
      options.addArguments('--headless=new');
    }
    
    // Incognito mode
    if (this.config.get('browser.incognito', false)) {
      options.addArguments('--inprivate');
    }
    
    const service = new edge.ServiceBuilder();
    
    return new Builder()
      .forBrowser('MicrosoftEdge')
      .setEdgeOptions(options)
      .setEdgeService(service)
      .build();
  }

  /**
   * Create Safari WebDriver
   * @returns {Promise<WebDriver>} Safari WebDriver instance
   */
  async createSafariDriver() {
    const options = new safari.Options();
    
    const service = new safari.ServiceBuilder();
    
    return new Builder()
      .forBrowser('safari')
      .setSafariOptions(options)
      .setSafariService(service)
      .build();
  }

  /**
   * Create Remote WebDriver for Grid execution
   * @param {string} browserName - Browser name
   * @returns {Promise<WebDriver>} Remote WebDriver instance
   */
  async createRemoteDriver(browserName) {
    const capabilities = new Capabilities();
    
    switch (browserName.toLowerCase()) {
      case 'chrome':
        capabilities.setBrowserName('chrome');
        break;
      case 'firefox':
        capabilities.setBrowserName('firefox');
        break;
      case 'edge':
        capabilities.setBrowserName('MicrosoftEdge');
        break;
      case 'safari':
        capabilities.setBrowserName('safari');
        break;
      default:
        capabilities.setBrowserName('chrome');
    }
    
    const gridHubUrl = this.config.getGridHubUrl();
    
    return new Builder()
      .withCapabilities(capabilities)
      .usingServer(gridHubUrl)
      .build();
  }

  /**
   * Setup WebDriver with common configurations
   * @param {WebDriver} driver - WebDriver instance
   */
  async setupDriver(driver) {
    // Set timeouts
    await driver.manage().setTimeouts({
      implicit: this.config.getImplicitWait(),
      pageLoad: this.config.getPageLoadTimeout(),
      script: this.config.get('execution.timeout.script_timeout', 30000)
    });
    
    // Maximize window if not headless
    if (!this.config.isHeadless() && this.config.get('browser.maximize', true)) {
      await driver.manage().window().maximize();
    }
    
    this.logger.debug('WebDriver setup completed');
  }

  /**
   * Quit WebDriver for specific worker
   * @param {string} workerId - Worker/thread identifier
   */
  async quitDriver(workerId = 'default') {
    const driver = this.drivers.get(workerId);
    
    if (driver) {
      try {
        await driver.quit();
        this.drivers.delete(workerId);
        this.logger.info(`Driver quit successfully for worker: ${workerId}`);
      } catch (error) {
        this.logger.warn(`Error while quitting driver for worker ${workerId}: ${error.message}`);
      }
    } else {
      this.logger.warn(`No driver found to quit for worker: ${workerId}`);
    }
  }

  /**
   * Quit all WebDriver instances
   */
  async quitAllDrivers() {
    this.logger.info(`Quitting all WebDriver instances. Active drivers: ${this.drivers.size}`);
    
    const quitPromises = Array.from(this.drivers.entries()).map(async ([workerId, driver]) => {
      try {
        await driver.quit();
      } catch (error) {
        this.logger.warn(`Error while quitting driver for worker ${workerId}: ${error.message}`);
      }
    });
    
    await Promise.all(quitPromises);
    this.drivers.clear();
    this.logger.info('All WebDriver instances have been quit');
  }

  /**
   * Get count of active WebDriver instances
   * @returns {number} Active driver count
   */
  getActiveDriverCount() {
    return this.drivers.size;
  }

  /**
   * Check if WebDriver exists for worker
   * @param {string} workerId - Worker/thread identifier
   * @returns {boolean} True if driver exists
   */
  hasDriver(workerId = 'default') {
    return this.drivers.has(workerId);
  }

  /**
   * Navigate to URL
   * @param {string} url - URL to navigate to
   * @param {string} workerId - Worker/thread identifier
   */
  async navigateToUrl(url, workerId = 'default') {
    const driver = this.getDriver(workerId);
    this.logger.info(`Navigating to URL: ${url} for worker: ${workerId}`);
    await driver.get(url);
  }

  /**
   * Navigate to base URL from configuration
   * @param {string} workerId - Worker/thread identifier
   */
  async navigateToBaseUrl(workerId = 'default') {
    await this.navigateToUrl(this.config.getBaseUrl(), workerId);
  }

  /**
   * Refresh current page
   * @param {string} workerId - Worker/thread identifier
   */
  async refreshPage(workerId = 'default') {
    const driver = this.getDriver(workerId);
    this.logger.info(`Refreshing page for worker: ${workerId}`);
    await driver.navigate().refresh();
  }

  /**
   * Get current page title
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<string>} Page title
   */
  async getPageTitle(workerId = 'default') {
    const driver = this.getDriver(workerId);
    return await driver.getTitle();
  }

  /**
   * Get current page URL
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<string>} Current URL
   */
  async getCurrentUrl(workerId = 'default') {
    const driver = this.getDriver(workerId);
    return await driver.getCurrentUrl();
  }

  /**
   * Take screenshot
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<string>} Screenshot as base64 string
   */
  async takeScreenshot(workerId = 'default') {
    const driver = this.getDriver(workerId);
    return await driver.takeScreenshot();
  }

  /**
   * Execute JavaScript
   * @param {string} script - JavaScript code to execute
   * @param {Array} args - Arguments for the script
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<*>} Script execution result
   */
  async executeScript(script, args = [], workerId = 'default') {
    const driver = this.getDriver(workerId);
    return await driver.executeScript(script, ...args);
  }

  /**
   * Find element
   * @param {By} locator - Element locator
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<WebElement>} WebElement
   */
  async findElement(locator, workerId = 'default') {
    const driver = this.getDriver(workerId);
    return await driver.findElement(locator);
  }

  /**
   * Find elements
   * @param {By} locator - Element locator
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<WebElement[]>} Array of WebElements
   */
  async findElements(locator, workerId = 'default') {
    const driver = this.getDriver(workerId);
    return await driver.findElements(locator);
  }

  /**
   * Wait for element to be located
   * @param {By} locator - Element locator
   * @param {number} timeout - Wait timeout in milliseconds
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<WebElement>} WebElement when found
   */
  async waitForElement(locator, timeout = null, workerId = 'default') {
    const driver = this.getDriver(workerId);
    timeout = timeout || this.config.getExplicitWait();
    return await driver.wait(until.elementLocated(locator), timeout);
  }

  /**
   * Wait for element to be visible
   * @param {WebElement|By} element - WebElement or locator
   * @param {number} timeout - Wait timeout in milliseconds
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<WebElement>} WebElement when visible
   */
  async waitForElementVisible(element, timeout = null, workerId = 'default') {
    const driver = this.getDriver(workerId);
    timeout = timeout || this.config.getExplicitWait();
    
    if (typeof element === 'function') {
      // It's a locator
      return await driver.wait(until.elementIsVisible(await driver.findElement(element)), timeout);
    } else {
      // It's already a WebElement
      return await driver.wait(until.elementIsVisible(element), timeout);
    }
  }

  /**
   * Wait for element to be clickable
   * @param {WebElement|By} element - WebElement or locator
   * @param {number} timeout - Wait timeout in milliseconds
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<WebElement>} WebElement when clickable
   */
  async waitForElementClickable(element, timeout = null, workerId = 'default') {
    const driver = this.getDriver(workerId);
    timeout = timeout || this.config.getExplicitWait();
    
    if (typeof element === 'function') {
      // It's a locator
      return await driver.wait(until.elementIsEnabled(await driver.findElement(element)), timeout);
    } else {
      // It's already a WebElement
      return await driver.wait(until.elementIsEnabled(element), timeout);
    }
  }
}

module.exports = DriverManager;
