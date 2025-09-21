const { remote } = require('appium');
const ConfigManager = require('../config/ConfigManager');
const Logger = require('../utils/Logger');

/**
 * Mobile Driver Manager for Appium in JavaScript
 * Handles Android and iOS driver instances for mobile testing
 * Supports remote ADB connections and parallel mobile testing
 */
class MobileDriverManager {
  constructor() {
    this.drivers = new Map(); // Store drivers per worker/thread
    this.config = ConfigManager.getInstance();
    this.logger = Logger.getInstance();
  }

  /**
   * Get singleton instance
   * @returns {MobileDriverManager} MobileDriverManager instance
   */
  static getInstance() {
    if (!MobileDriverManager.instance) {
      MobileDriverManager.instance = new MobileDriverManager();
    }
    return MobileDriverManager.instance;
  }

  /**
   * Initialize mobile driver for current worker
   * @param {string} platform - Platform (Android/iOS)
   * @param {string} deviceName - Device name or ADB device ID
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<WebDriver>} Appium driver instance
   */
  async initializeMobileDriver(platform = null, deviceName = null, workerId = 'default') {
    platform = platform || this.config.getMobilePlatform();
    deviceName = deviceName || this.config.getMobileDeviceName();
    
    this.logger.info(`Initializing ${platform} mobile driver for device: ${deviceName} on worker: ${workerId}`);
    
    try {
      const driver = await this.createMobileDriver(platform, deviceName);
      await this.setupMobileDriver(driver);
      
      this.drivers.set(workerId, driver);
      this.logger.info(`Mobile driver initialized successfully for worker: ${workerId}`);
      
      return driver;
    } catch (error) {
      this.logger.error(`Failed to initialize mobile driver for worker ${workerId}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get mobile driver instance for current worker
   * @param {string} workerId - Worker/thread identifier
   * @returns {WebDriver} Appium driver instance
   */
  getMobileDriver(workerId = 'default') {
    const driver = this.drivers.get(workerId);
    if (!driver) {
      this.logger.warn(`No mobile driver found for worker: ${workerId}. Initializing default driver.`);
      return this.initializeMobileDriver(null, null, workerId);
    }
    return driver;
  }

  /**
   * Create mobile driver based on platform
   * @param {string} platform - Platform (Android/iOS)
   * @param {string} deviceName - Device name or ADB device ID
   * @returns {Promise<WebDriver>} Appium driver instance
   */
  async createMobileDriver(platform, deviceName) {
    platform = platform.toLowerCase().trim();
    const appiumServerUrl = this.config.getAppiumServerUrl();
    
    switch (platform) {
      case 'android':
        return this.createAndroidDriver(appiumServerUrl, deviceName);
      case 'ios':
        return this.createIOSDriver(appiumServerUrl, deviceName);
      default:
        this.logger.warn(`Platform '${platform}' not supported. Using Android as default.`);
        return this.createAndroidDriver(appiumServerUrl, deviceName);
    }
  }

  /**
   * Create Android driver with capabilities
   * @param {string} appiumServerUrl - Appium server URL
   * @param {string} deviceName - Device name
   * @returns {Promise<WebDriver>} Android driver instance
   */
  async createAndroidDriver(appiumServerUrl, deviceName) {
    const capabilities = {
      platformName: 'Android',
      deviceName: deviceName,
      automationName: 'UiAutomator2',
      ...this.config.getMobileCapabilities('android')
    };

    // App-specific capabilities
    const appPackage = this.config.get('mobile.app_package');
    const appActivity = this.config.get('mobile.app_activity');
    
    if (appPackage) {
      capabilities.appPackage = appPackage;
    }
    if (appActivity) {
      capabilities.appActivity = appActivity;
    }

    // Reset capabilities
    capabilities.noReset = this.config.get('mobile.no_reset', false);
    capabilities.fullReset = this.config.get('mobile.full_reset', false);
    capabilities.autoGrantPermissions = this.config.get('mobile.auto_grant_permissions', true);

    // Browser testing capabilities (for mobile web testing)
    capabilities.browserName = 'Chrome';

    // ADB connection settings for remote devices
    capabilities.adbExecTimeout = 20000;
    capabilities.androidDeviceReadyTimeout = 30;
    capabilities.androidInstallTimeout = 90000;

    // Performance optimizations
    capabilities.skipDeviceInitialization = false;
    capabilities.skipServerInstallation = false;
    capabilities.ignoreHiddenApiPolicyError = true;

    this.logger.info(`Creating Android driver with capabilities:`, capabilities);
    
    return await remote({
      protocol: 'http',
      hostname: new URL(appiumServerUrl).hostname,
      port: parseInt(new URL(appiumServerUrl).port) || 4723,
      path: '/wd/hub',
      capabilities
    });
  }

  /**
   * Create iOS driver with capabilities
   * @param {string} appiumServerUrl - Appium server URL
   * @param {string} deviceName - Device name
   * @returns {Promise<WebDriver>} iOS driver instance
   */
  async createIOSDriver(appiumServerUrl, deviceName) {
    const capabilities = {
      platformName: 'iOS',
      deviceName: deviceName,
      automationName: 'XCUITest',
      ...this.config.getMobileCapabilities('ios')
    };

    // Browser testing for iOS
    capabilities.browserName = 'Safari';

    // Reset capabilities
    capabilities.noReset = this.config.get('mobile.no_reset', false);
    capabilities.fullReset = this.config.get('mobile.full_reset', false);

    this.logger.info(`Creating iOS driver with capabilities:`, capabilities);
    
    return await remote({
      protocol: 'http',
      hostname: new URL(appiumServerUrl).hostname,
      port: parseInt(new URL(appiumServerUrl).port) || 4723,
      path: '/wd/hub',
      capabilities
    });
  }

  /**
   * Setup mobile driver with common configurations
   * @param {WebDriver} driver - Appium driver instance
   */
  async setupMobileDriver(driver) {
    // Set timeouts
    await driver.setTimeout('implicit', this.config.getImplicitWait());
    
    this.logger.debug('Mobile driver setup completed');
  }

  /**
   * Quit mobile driver for specific worker
   * @param {string} workerId - Worker/thread identifier
   */
  async quitMobileDriver(workerId = 'default') {
    const driver = this.drivers.get(workerId);
    
    if (driver) {
      try {
        await driver.deleteSession();
        this.drivers.delete(workerId);
        this.logger.info(`Mobile driver quit successfully for worker: ${workerId}`);
      } catch (error) {
        this.logger.warn(`Error while quitting mobile driver for worker ${workerId}: ${error.message}`);
      }
    } else {
      this.logger.warn(`No mobile driver found to quit for worker: ${workerId}`);
    }
  }

  /**
   * Quit all mobile driver instances
   */
  async quitAllMobileDrivers() {
    this.logger.info(`Quitting all mobile driver instances. Active drivers: ${this.drivers.size}`);
    
    const quitPromises = Array.from(this.drivers.entries()).map(async ([workerId, driver]) => {
      try {
        await driver.deleteSession();
      } catch (error) {
        this.logger.warn(`Error while quitting mobile driver for worker ${workerId}: ${error.message}`);
      }
    });
    
    await Promise.all(quitPromises);
    this.drivers.clear();
    this.logger.info('All mobile driver instances have been quit');
  }

  /**
   * Get count of active mobile driver instances
   * @returns {number} Active driver count
   */
  getActiveMobileDriverCount() {
    return this.drivers.size;
  }

  /**
   * Check if mobile driver exists for worker
   * @param {string} workerId - Worker/thread identifier
   * @returns {boolean} True if driver exists
   */
  hasMobileDriver(workerId = 'default') {
    return this.drivers.has(workerId);
  }

  /**
   * Navigate to URL (for mobile web testing)
   * @param {string} url - URL to navigate to
   * @param {string} workerId - Worker/thread identifier
   */
  async navigateToUrl(url, workerId = 'default') {
    const driver = this.getMobileDriver(workerId);
    this.logger.info(`Navigating to URL: ${url} on mobile worker: ${workerId}`);
    await driver.url(url);
  }

  /**
   * Navigate to base URL from configuration
   * @param {string} workerId - Worker/thread identifier
   */
  async navigateToBaseUrl(workerId = 'default') {
    await this.navigateToUrl(this.config.getBaseUrl(), workerId);
  }

  /**
   * Get current context (NATIVE_APP or WEBVIEW)
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<string>} Current context
   */
  async getCurrentContext(workerId = 'default') {
    const driver = this.getMobileDriver(workerId);
    return await driver.getContext();
  }

  /**
   * Get all available contexts
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<string[]>} Array of available contexts
   */
  async getContexts(workerId = 'default') {
    const driver = this.getMobileDriver(workerId);
    return await driver.getContexts();
  }

  /**
   * Switch to web context for hybrid app testing
   * @param {string} workerId - Worker/thread identifier
   */
  async switchToWebContext(workerId = 'default') {
    const driver = this.getMobileDriver(workerId);
    const contexts = await driver.getContexts();
    
    for (const context of contexts) {
      if (context.includes('WEBVIEW')) {
        await driver.switchContext(context);
        this.logger.info(`Switched to web context: ${context}`);
        return;
      }
    }
    
    this.logger.warn('No web context found');
  }

  /**
   * Switch to native context
   * @param {string} workerId - Worker/thread identifier
   */
  async switchToNativeContext(workerId = 'default') {
    const driver = this.getMobileDriver(workerId);
    await driver.switchContext('NATIVE_APP');
    this.logger.info('Switched to native context');
  }

  /**
   * Install app (Android only)
   * @param {string} appPath - Path to app file
   * @param {string} workerId - Worker/thread identifier
   */
  async installApp(appPath, workerId = 'default') {
    const driver = this.getMobileDriver(workerId);
    
    try {
      await driver.installApp(appPath);
      this.logger.info(`App installed: ${appPath}`);
    } catch (error) {
      this.logger.warn(`Install app not supported or failed: ${error.message}`);
    }
  }

  /**
   * Remove app (Android only)
   * @param {string} bundleId - Bundle ID or package name
   * @param {string} workerId - Worker/thread identifier
   */
  async removeApp(bundleId, workerId = 'default') {
    const driver = this.getMobileDriver(workerId);
    
    try {
      await driver.removeApp(bundleId);
      this.logger.info(`App removed: ${bundleId}`);
    } catch (error) {
      this.logger.warn(`Remove app not supported or failed: ${error.message}`);
    }
  }

  /**
   * Check if app is installed
   * @param {string} bundleId - Bundle ID or package name
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<boolean>} True if app is installed
   */
  async isAppInstalled(bundleId, workerId = 'default') {
    const driver = this.getMobileDriver(workerId);
    
    try {
      return await driver.isAppInstalled(bundleId);
    } catch (error) {
      this.logger.warn(`App installed check not supported: ${error.message}`);
      return false;
    }
  }

  /**
   * Take screenshot
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<string>} Screenshot as base64 string
   */
  async takeScreenshot(workerId = 'default') {
    const driver = this.getMobileDriver(workerId);
    return await driver.takeScreenshot();
  }

  /**
   * Get page source
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<string>} Page source
   */
  async getPageSource(workerId = 'default') {
    const driver = this.getMobileDriver(workerId);
    return await driver.getPageSource();
  }

  /**
   * Find element by accessibility ID
   * @param {string} accessibilityId - Accessibility ID
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<WebElement>} WebElement
   */
  async findElementByAccessibilityId(accessibilityId, workerId = 'default') {
    const driver = this.getMobileDriver(workerId);
    return await driver.$(`~${accessibilityId}`);
  }

  /**
   * Find element by XPath
   * @param {string} xpath - XPath expression
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<WebElement>} WebElement
   */
  async findElementByXPath(xpath, workerId = 'default') {
    const driver = this.getMobileDriver(workerId);
    return await driver.$(xpath);
  }

  /**
   * Find elements by XPath
   * @param {string} xpath - XPath expression
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<WebElement[]>} Array of WebElements
   */
  async findElementsByXPath(xpath, workerId = 'default') {
    const driver = this.getMobileDriver(workerId);
    return await driver.$$(xpath);
  }

  /**
   * Tap element
   * @param {WebElement} element - Element to tap
   * @param {string} workerId - Worker/thread identifier
   */
  async tapElement(element, workerId = 'default') {
    await element.click();
    this.logger.debug('Tapped element');
  }

  /**
   * Swipe gesture
   * @param {Object} startCoords - Start coordinates {x, y}
   * @param {Object} endCoords - End coordinates {x, y}
   * @param {number} duration - Swipe duration in milliseconds
   * @param {string} workerId - Worker/thread identifier
   */
  async swipe(startCoords, endCoords, duration = 1000, workerId = 'default') {
    const driver = this.getMobileDriver(workerId);
    
    try {
      await driver.touchAction([
        { action: 'press', x: startCoords.x, y: startCoords.y },
        { action: 'wait', ms: duration },
        { action: 'moveTo', x: endCoords.x, y: endCoords.y },
        { action: 'release' }
      ]);
      this.logger.debug(`Swiped from ${JSON.stringify(startCoords)} to ${JSON.stringify(endCoords)}`);
    } catch (error) {
      this.logger.warn(`Swipe gesture failed: ${error.message}`);
    }
  }

  /**
   * Scroll to element
   * @param {WebElement} element - Element to scroll to
   * @param {string} workerId - Worker/thread identifier
   */
  async scrollToElement(element, workerId = 'default') {
    const driver = this.getMobileDriver(workerId);
    
    try {
      await driver.execute('mobile: scroll', { element: element.elementId, direction: 'down' });
      this.logger.debug('Scrolled to element');
    } catch (error) {
      this.logger.warn(`Scroll to element failed: ${error.message}`);
    }
  }
}

module.exports = MobileDriverManager;
