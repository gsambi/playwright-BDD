const { chromium, firefox, webkit } = require('playwright');
const ConfigManager = require('../config/ConfigManager');
const Logger = require('../utils/Logger');

/**
 * Playwright Manager for Browser and Context Management
 * Handles browser instances for parallel execution
 * Supports cross-browser testing and mobile emulation
 */
class PlaywrightManager {
  constructor() {
    this.browsers = new Map(); // Store browsers per worker/thread
    this.contexts = new Map(); // Store contexts per worker/thread
    this.pages = new Map(); // Store pages per worker/thread
    this.config = ConfigManager.getInstance();
    this.logger = Logger.getInstance();
  }

  /**
   * Get singleton instance
   * @returns {PlaywrightManager} PlaywrightManager instance
   */
  static getInstance() {
    if (!PlaywrightManager.instance) {
      PlaywrightManager.instance = new PlaywrightManager();
    }
    return PlaywrightManager.instance;
  }

  /**
   * Initialize browser for current worker
   * @param {string} browserName - Browser name (chromium, firefox, webkit, chrome, msedge)
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<Page>} Playwright Page instance
   */
  async initializeBrowser(browserName = null, workerId = 'default') {
    browserName = browserName || this.config.getBrowser();
    
    this.logger.info(`Initializing ${browserName} browser for worker: ${workerId}`);
    
    try {
      const browser = await this.createBrowser(browserName);
      const context = await this.createContext(browser, browserName);
      const page = await context.newPage();
      
      await this.setupPage(page);
      
      this.browsers.set(workerId, browser);
      this.contexts.set(workerId, context);
      this.pages.set(workerId, page);
      
      this.logger.info(`Browser initialized successfully for worker: ${workerId}`);
      
      return page;
    } catch (error) {
      this.logger.error(`Failed to initialize browser for worker ${workerId}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Initialize mobile browser for current worker
   * @param {string} deviceType - Device type (android, ios, tablet_android, tablet_ios)
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<Page>} Playwright Page instance with mobile emulation
   */
  async initializeMobileBrowser(deviceType = 'android', workerId = 'default') {
    this.logger.info(`Initializing mobile browser for device: ${deviceType} on worker: ${workerId}`);
    
    try {
      const browser = await this.createBrowser('chromium'); // Use chromium for mobile
      const context = await this.createMobileContext(browser, deviceType);
      const page = await context.newPage();
      
      await this.setupPage(page);
      
      this.browsers.set(workerId, browser);
      this.contexts.set(workerId, context);
      this.pages.set(workerId, page);
      
      this.logger.info(`Mobile browser initialized successfully for worker: ${workerId}`);
      
      return page;
    } catch (error) {
      this.logger.error(`Failed to initialize mobile browser for worker ${workerId}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get Page instance for current worker
   * @param {string} workerId - Worker/thread identifier
   * @returns {Page} Playwright Page instance
   */
  getPage(workerId = 'default') {
    const page = this.pages.get(workerId);
    if (!page) {
      this.logger.warn(`No page found for worker: ${workerId}. Initializing default browser.`);
      return this.initializeBrowser(this.config.getBrowser(), workerId);
    }
    return page;
  }

  /**
   * Get Context instance for current worker
   * @param {string} workerId - Worker/thread identifier
   * @returns {BrowserContext} Playwright BrowserContext instance
   */
  getContext(workerId = 'default') {
    const context = this.contexts.get(workerId);
    if (!context) {
      this.logger.warn(`No context found for worker: ${workerId}`);
      return null;
    }
    return context;
  }

  /**
   * Get Browser instance for current worker
   * @param {string} workerId - Worker/thread identifier
   * @returns {Browser} Playwright Browser instance
   */
  getBrowser(workerId = 'default') {
    const browser = this.browsers.get(workerId);
    if (!browser) {
      this.logger.warn(`No browser found for worker: ${workerId}`);
      return null;
    }
    return browser;
  }

  /**
   * Create browser based on browser name
   * @param {string} browserName - Browser name
   * @returns {Promise<Browser>} Playwright Browser instance
   */
  async createBrowser(browserName) {
    browserName = browserName.toLowerCase().trim();
    const browserOptions = this.config.getBrowserOptions(browserName);
    
    this.logger.debug(`Creating ${browserName} browser with options:`, browserOptions);
    
    switch (browserName) {
      case 'chromium':
      case 'chrome':
        return await chromium.launch(browserOptions);
      case 'firefox':
        return await firefox.launch(browserOptions);
      case 'webkit':
      case 'safari':
        return await webkit.launch(browserOptions);
      case 'msedge':
        return await chromium.launch({
          ...browserOptions,
          channel: 'msedge'
        });
      default:
        this.logger.warn(`Browser '${browserName}' not supported. Using Chromium as default.`);
        return await chromium.launch(browserOptions);
    }
  }

  /**
   * Create browser context with configuration
   * @param {Browser} browser - Playwright Browser instance
   * @param {string} browserName - Browser name for specific configurations
   * @returns {Promise<BrowserContext>} Playwright BrowserContext instance
   */
  async createContext(browser, browserName) {
    const contextOptions = this.config.getContextOptions();
    const timeouts = this.config.getTimeouts();
    
    // Add browser-specific context options
    const context = await browser.newContext({
      ...contextOptions,
      recordVideo: this.config.areVideosEnabled() ? {
        dir: this.config.get('reporting.videos.path', 'test-results/videos'),
        size: contextOptions.viewport
      } : undefined,
      recordHar: this.config.get('performance.record_har', false) ? {
        path: `test-results/har/${Date.now()}-${browserName}.har`
      } : undefined,
    });

    // Set timeouts
    context.setDefaultTimeout(timeouts.action);
    context.setDefaultNavigationTimeout(timeouts.navigation);

    // Enable tracing if configured
    if (this.config.areTracesEnabled()) {
      await context.tracing.start({
        screenshots: true,
        snapshots: true,
        sources: true
      });
    }

    return context;
  }

  /**
   * Create mobile browser context with device emulation
   * @param {Browser} browser - Playwright Browser instance
   * @param {string} deviceType - Device type
   * @returns {Promise<BrowserContext>} Playwright BrowserContext instance with mobile emulation
   */
  async createMobileContext(browser, deviceType) {
    const deviceConfig = this.config.getMobileDeviceConfig(deviceType);
    const contextOptions = this.config.getContextOptions();
    const timeouts = this.config.getTimeouts();
    
    const mobileContextOptions = {
      ...contextOptions,
      ...deviceConfig,
      recordVideo: this.config.areVideosEnabled() ? {
        dir: this.config.get('reporting.videos.path', 'test-results/videos'),
        size: deviceConfig.viewport
      } : undefined,
    };

    const context = await browser.newContext(mobileContextOptions);

    // Set timeouts
    context.setDefaultTimeout(timeouts.action);
    context.setDefaultNavigationTimeout(timeouts.navigation);

    // Enable tracing if configured
    if (this.config.areTracesEnabled()) {
      await context.tracing.start({
        screenshots: true,
        snapshots: true,
        sources: true
      });
    }

    return context;
  }

  /**
   * Setup page with common configurations
   * @param {Page} page - Playwright Page instance
   */
  async setupPage(page) {
    const timeouts = this.config.getTimeouts();
    
    // Set timeouts
    page.setDefaultTimeout(timeouts.action);
    page.setDefaultNavigationTimeout(timeouts.navigation);

    // Set viewport if not already set by context
    if (this.config.get('browser.maximize', true) && !this.config.get('mobile.devices')) {
      await page.setViewportSize(this.config.getViewport());
    }

    // Add extra HTTP headers if configured
    const extraHeaders = this.config.get('security.extra_http_headers', {});
    if (Object.keys(extraHeaders).length > 0) {
      await page.setExtraHTTPHeaders(extraHeaders);
    }

    // Set network conditions if configured
    const networkConditions = this.config.getNetworkConditions();
    if (networkConditions.offline) {
      await page.context().setOffline(true);
    }

    // Add console and error listeners for debugging
    if (this.config.getLoggingConfig().playwrightLogs) {
      page.on('console', msg => {
        if (msg.type() === 'error') {
          this.logger.warn(`Browser console error: ${msg.text()}`);
        }
      });

      page.on('pageerror', error => {
        this.logger.error(`Page error: ${error.message}`);
      });

      page.on('requestfailed', request => {
        this.logger.warn(`Request failed: ${request.url()} - ${request.failure().errorText}`);
      });
    }

    this.logger.debug('Page setup completed');
  }

  /**
   * Navigate to URL
   * @param {string} url - URL to navigate to
   * @param {string} workerId - Worker/thread identifier
   * @param {Object} options - Navigation options
   */
  async navigateToUrl(url, workerId = 'default', options = {}) {
    const page = this.getPage(workerId);
    this.logger.info(`Navigating to URL: ${url} for worker: ${workerId}`);
    
    const navigationOptions = {
      waitUntil: this.config.get('performance.page_load_strategy', 'domcontentloaded'),
      timeout: this.config.getTimeouts().navigation,
      ...options
    };

    await page.goto(url, navigationOptions);
  }

  /**
   * Navigate to base URL from configuration
   * @param {string} workerId - Worker/thread identifier
   */
  async navigateToBaseUrl(workerId = 'default') {
    await this.navigateToUrl(this.config.getBaseUrl(), workerId);
  }

  /**
   * Take screenshot
   * @param {string} workerId - Worker/thread identifier
   * @param {Object} options - Screenshot options
   * @returns {Promise<Buffer>} Screenshot buffer
   */
  async takeScreenshot(workerId = 'default', options = {}) {
    const page = this.getPage(workerId);
    
    const screenshotOptions = {
      fullPage: this.config.isFullPageScreenshot(),
      type: 'png',
      ...options
    };

    return await page.screenshot(screenshotOptions);
  }

  /**
   * Close browser for specific worker
   * @param {string} workerId - Worker/thread identifier
   */
  async closeBrowser(workerId = 'default') {
    const context = this.contexts.get(workerId);
    const browser = this.browsers.get(workerId);
    
    try {
      // Stop tracing if enabled
      if (context && this.config.areTracesEnabled()) {
        await context.tracing.stop({
          path: `test-results/traces/${Date.now()}-${workerId}.zip`
        });
      }

      // Close context
      if (context) {
        await context.close();
        this.contexts.delete(workerId);
      }

      // Close browser
      if (browser) {
        await browser.close();
        this.browsers.delete(workerId);
      }

      // Remove page reference
      this.pages.delete(workerId);
      
      this.logger.info(`Browser closed successfully for worker: ${workerId}`);
    } catch (error) {
      this.logger.warn(`Error while closing browser for worker ${workerId}: ${error.message}`);
    }
  }

  /**
   * Close all browsers
   */
  async closeAllBrowsers() {
    this.logger.info(`Closing all browsers. Active browsers: ${this.browsers.size}`);
    
    const closePromises = Array.from(this.browsers.keys()).map(workerId => 
      this.closeBrowser(workerId)
    );
    
    await Promise.all(closePromises);
    this.logger.info('All browsers have been closed');
  }

  /**
   * Get count of active browser instances
   * @returns {number} Active browser count
   */
  getActiveBrowserCount() {
    return this.browsers.size;
  }

  /**
   * Check if browser exists for worker
   * @param {string} workerId - Worker/thread identifier
   * @returns {boolean} True if browser exists
   */
  hasBrowser(workerId = 'default') {
    return this.browsers.has(workerId);
  }

  /**
   * Check if page exists for worker
   * @param {string} workerId - Worker/thread identifier
   * @returns {boolean} True if page exists
   */
  hasPage(workerId = 'default') {
    return this.pages.has(workerId);
  }

  /**
   * Create new page in existing context
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<Page>} New Playwright Page instance
   */
  async createNewPage(workerId = 'default') {
    const context = this.getContext(workerId);
    if (!context) {
      throw new Error(`No context found for worker: ${workerId}`);
    }

    const page = await context.newPage();
    await this.setupPage(page);
    
    // Store as additional page (could use array for multiple pages per worker)
    this.pages.set(`${workerId}-new`, page);
    
    return page;
  }

  /**
   * Switch to different page
   * @param {string} workerId - Worker/thread identifier
   * @param {number} pageIndex - Page index (0-based)
   * @returns {Promise<Page>} Playwright Page instance
   */
  async switchToPage(workerId = 'default', pageIndex = 0) {
    const context = this.getContext(workerId);
    if (!context) {
      throw new Error(`No context found for worker: ${workerId}`);
    }

    const pages = context.pages();
    if (pageIndex >= pages.length) {
      throw new Error(`Page index ${pageIndex} out of bounds. Available pages: ${pages.length}`);
    }

    const page = pages[pageIndex];
    this.pages.set(workerId, page);
    
    return page;
  }

  /**
   * Execute JavaScript in page
   * @param {string} script - JavaScript code to execute
   * @param {Array} args - Arguments for the script
   * @param {string} workerId - Worker/thread identifier
   * @returns {Promise<*>} Script execution result
   */
  async executeScript(script, args = [], workerId = 'default') {
    const page = this.getPage(workerId);
    return await page.evaluate(script, ...args);
  }

  /**
   * Wait for network idle
   * @param {string} workerId - Worker/thread identifier
   * @param {number} timeout - Wait timeout
   */
  async waitForNetworkIdle(workerId = 'default', timeout = 30000) {
    const page = this.getPage(workerId);
    await page.waitForLoadState('networkidle', { timeout });
  }

  /**
   * Set offline mode
   * @param {boolean} offline - Offline mode
   * @param {string} workerId - Worker/thread identifier
   */
  async setOffline(offline, workerId = 'default') {
    const context = this.getContext(workerId);
    await context.setOffline(offline);
  }

  /**
   * Clear browser data
   * @param {string} workerId - Worker/thread identifier
   */
  async clearBrowserData(workerId = 'default') {
    const context = this.getContext(workerId);
    await context.clearCookies();
    await context.clearPermissions();
  }

  /**
   * Get browser information
   * @param {string} workerId - Worker/thread identifier
   * @returns {Object} Browser information
   */
  getBrowserInfo(workerId = 'default') {
    const browser = this.getBrowser(workerId);
    if (!browser) {
      return null;
    }

    return {
      name: browser.browserType().name(),
      version: browser.version(),
      connected: browser.isConnected(),
      contexts: browser.contexts().length
    };
  }
}

module.exports = PlaywrightManager;
