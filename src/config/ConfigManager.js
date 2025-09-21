const fs = require('fs');
const path = require('path');
const yaml = require('yaml');
const _ = require('lodash');

/**
 * Configuration Manager for Playwright Cucumber Framework
 * Handles configuration loading from YAML files
 * Supports environment variable overrides and device configurations
 */
class ConfigManager {
  constructor() {
    this.config = null;
    this.loadConfiguration();
  }

  /**
   * Get singleton instance
   * @returns {ConfigManager} ConfigManager instance
   */
  static getInstance() {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  /**
   * Load configuration from YAML file
   */
  loadConfiguration() {
    try {
      const configPath = path.join(__dirname, 'config.yml');
      const configContent = fs.readFileSync(configPath, 'utf8');
      this.config = yaml.parse(configContent);
      
      // Override with environment variables
      this.applyEnvironmentOverrides();
      
      console.log('Playwright configuration loaded successfully');
    } catch (error) {
      console.error('Failed to load configuration:', error.message);
      this.config = this.getDefaultConfig();
    }
  }

  /**
   * Apply environment variable overrides
   */
  applyEnvironmentOverrides() {
    // Browser configuration
    if (process.env.BROWSER) {
      this.config.browser.default = process.env.BROWSER;
    }
    
    if (process.env.HEADLESS !== undefined) {
      this.config.browser.headless = process.env.HEADLESS === 'true';
    }
    
    // Execution configuration
    if (process.env.EXECUTION_MODE) {
      this.config.execution.mode = process.env.EXECUTION_MODE;
    }
    
    if (process.env.PARALLEL_WORKERS) {
      this.config.execution.parallel.worker_count = parseInt(process.env.PARALLEL_WORKERS);
    }
    
    // Environment URL
    if (process.env.BASE_URL) {
      this.config.aut.base_url = process.env.BASE_URL;
    }
    
    if (process.env.ENVIRONMENT) {
      const env = process.env.ENVIRONMENT;
      const envConfig = this.config.environments[env];
      if (envConfig) {
        this.config.aut.base_url = envConfig.base_url;
        this.config.aut.api_base_url = envConfig.api_url;
      }
    }
    
    // Performance configuration
    if (process.env.SLOW_MO) {
      this.config.performance.slow_mo = parseInt(process.env.SLOW_MO);
    }
    
    // Timeout overrides
    if (process.env.TEST_TIMEOUT) {
      this.config.execution.timeout.test_timeout = parseInt(process.env.TEST_TIMEOUT);
    }
    
    // CI configuration
    if (process.env.CI) {
      this.config.ci.enabled = true;
      this.config.execution.retry.max_attempts = this.config.ci.retries;
      this.config.execution.parallel.worker_count = this.config.ci.workers;
    }
  }

  /**
   * Get default configuration
   * @returns {Object} Default configuration object
   */
  getDefaultConfig() {
    return {
      application: {
        name: 'Playwright Cucumber Framework',
        version: '1.0.0',
        environment: 'test'
      },
      execution: {
        mode: 'scenario',
        parallel: {
          enabled: true,
          worker_count: 10,
          max_workers: 50
        },
        timeout: {
          test_timeout: 60000,
          expect_timeout: 30000,
          action_timeout: 30000,
          navigation_timeout: 60000
        }
      },
      browser: {
        default: 'chromium',
        headless: true,
        maximize: true
      },
      aut: {
        base_url: 'https://example.com'
      },
      reporting: {
        screenshots: {
          enabled: true,
          mode: 'only-on-failure',
          path: 'test-results/screenshots'
        }
      }
    };
  }

  /**
   * Get configuration value by path
   * @param {string} path - Dot notation path (e.g., 'browser.default')
   * @param {*} defaultValue - Default value if path not found
   * @returns {*} Configuration value
   */
  get(path, defaultValue = null) {
    return _.get(this.config, path, defaultValue);
  }

  /**
   * Set configuration value by path
   * @param {string} path - Dot notation path
   * @param {*} value - Value to set
   */
  set(path, value) {
    _.set(this.config, path, value);
  }

  /**
   * Get full configuration object
   * @returns {Object} Configuration object
   */
  getConfig() {
    return this.config;
  }

  /**
   * Get browser configuration
   * @returns {string} Browser name
   */
  getBrowser() {
    return this.get('browser.default', 'chromium');
  }

  /**
   * Get base URL
   * @returns {string} Base URL
   */
  getBaseUrl() {
    return this.get('aut.base_url', 'https://example.com');
  }

  /**
   * Get API base URL
   * @returns {string} API base URL
   */
  getApiBaseUrl() {
    return this.get('aut.api_base_url', 'https://api.example.com');
  }

  /**
   * Get execution mode
   * @returns {string} Execution mode (scenario/feature)
   */
  getExecutionMode() {
    return this.get('execution.mode', 'scenario');
  }

  /**
   * Check if parallel execution is enabled
   * @returns {boolean} True if parallel execution is enabled
   */
  isParallelExecutionEnabled() {
    return this.get('execution.parallel.enabled', true);
  }

  /**
   * Get parallel worker count
   * @returns {number} Worker count
   */
  getWorkerCount() {
    return this.get('execution.parallel.worker_count', 10);
  }

  /**
   * Check if headless mode is enabled
   * @returns {boolean} True if headless mode is enabled
   */
  isHeadless() {
    return this.get('browser.headless', true);
  }

  /**
   * Get viewport configuration
   * @returns {Object} Viewport configuration
   */
  getViewport() {
    return {
      width: this.get('viewport.width', 1280),
      height: this.get('viewport.height', 720)
    };
  }

  /**
   * Get mobile viewport configuration
   * @returns {Object} Mobile viewport configuration
   */
  getMobileViewport() {
    return {
      width: this.get('viewport.mobile.width', 375),
      height: this.get('viewport.mobile.height', 667)
    };
  }

  /**
   * Get timeout configurations
   * @returns {Object} Timeout configuration
   */
  getTimeouts() {
    return {
      test: this.get('execution.timeout.test_timeout', 60000),
      expect: this.get('execution.timeout.expect_timeout', 30000),
      action: this.get('execution.timeout.action_timeout', 30000),
      navigation: this.get('execution.timeout.navigation_timeout', 60000)
    };
  }

  /**
   * Get browser launch options for specific browser
   * @param {string} browserName - Browser name
   * @returns {Object} Browser launch options
   */
  getBrowserOptions(browserName) {
    const browserConfig = this.get(`browser.browsers.${browserName}`, {});
    const options = {
      headless: this.isHeadless(),
      args: browserConfig.args || [],
    };

    if (browserConfig.channel) {
      options.channel = browserConfig.channel;
    }

    if (this.get('performance.slow_mo', 0) > 0) {
      options.slowMo = this.get('performance.slow_mo');
    }

    return options;
  }

  /**
   * Get mobile device configuration
   * @param {string} deviceType - Device type (android/ios/tablet_android/tablet_ios)
   * @returns {Object} Mobile device configuration
   */
  getMobileDeviceConfig(deviceType) {
    return this.get(`mobile.devices.${deviceType}`, {});
  }

  /**
   * Get context options for browser context
   * @returns {Object} Context options
   */
  getContextOptions() {
    const options = {
      viewport: this.getViewport(),
      ignoreHTTPSErrors: this.get('security.ignore_https_errors', true),
      bypassCSP: this.get('security.bypass_csp', false),
      extraHTTPHeaders: this.get('security.extra_http_headers', {}),
    };

    // Add geolocation if enabled
    if (this.get('geolocation.enabled', false)) {
      options.geolocation = {
        latitude: this.get('geolocation.latitude'),
        longitude: this.get('geolocation.longitude'),
        accuracy: this.get('geolocation.accuracy', 100)
      };
    }

    // Add permissions
    const permissions = this.get('permissions.granted', []);
    if (permissions.length > 0) {
      options.permissions = permissions;
    }

    return options;
  }

  /**
   * Get API configuration
   * @returns {Object} API configuration
   */
  getApiConfig() {
    return {
      timeout: this.get('api.timeout', 30000),
      retries: this.get('api.retries', 3),
      headers: this.get('api.headers', {})
    };
  }

  /**
   * Check if screenshots are enabled
   * @returns {boolean} True if screenshots are enabled
   */
  areScreenshotsEnabled() {
    return this.get('reporting.screenshots.enabled', true);
  }

  /**
   * Get screenshot mode
   * @returns {string} Screenshot mode
   */
  getScreenshotMode() {
    return this.get('reporting.screenshots.mode', 'only-on-failure');
  }

  /**
   * Get screenshots path
   * @returns {string} Screenshots path
   */
  getScreenshotsPath() {
    return this.get('reporting.screenshots.path', 'test-results/screenshots');
  }

  /**
   * Check if full page screenshots are enabled
   * @returns {boolean} True if full page screenshots are enabled
   */
  isFullPageScreenshot() {
    return this.get('reporting.screenshots.full_page', true);
  }

  /**
   * Check if videos are enabled
   * @returns {boolean} True if videos are enabled
   */
  areVideosEnabled() {
    return this.get('reporting.videos.enabled', true);
  }

  /**
   * Get video mode
   * @returns {string} Video mode
   */
  getVideoMode() {
    return this.get('reporting.videos.mode', 'retain-on-failure');
  }

  /**
   * Check if traces are enabled
   * @returns {boolean} True if traces are enabled
   */
  areTracesEnabled() {
    return this.get('reporting.traces.enabled', true);
  }

  /**
   * Get trace mode
   * @returns {string} Trace mode
   */
  getTraceMode() {
    return this.get('reporting.traces.mode', 'on-first-retry');
  }

  /**
   * Get retry configuration
   * @returns {Object} Retry configuration
   */
  getRetryConfig() {
    return {
      enabled: this.get('execution.retry.enabled', true),
      maxAttempts: this.get('execution.retry.max_attempts', 2),
      delay: this.get('execution.retry.delay_between_attempts', 1000)
    };
  }

  /**
   * Get logging configuration
   * @returns {Object} Logging configuration
   */
  getLoggingConfig() {
    return {
      level: this.get('logging.level', 'info'),
      fileOutput: this.get('logging.file_output', true),
      consoleOutput: this.get('logging.console_output', true),
      logFilePath: this.get('logging.log_file_path', 'logs/automation.log'),
      playwrightLogs: this.get('logging.playwright_logs', true)
    };
  }

  /**
   * Get environment-specific configuration
   * @param {string} environment - Environment name
   * @returns {Object} Environment configuration
   */
  getEnvironmentConfig(environment) {
    return this.get(`environments.${environment}`, {});
  }

  /**
   * Get network conditions for simulation
   * @returns {Object} Network conditions
   */
  getNetworkConditions() {
    return this.get('performance.network_conditions', {});
  }

  /**
   * Check if CI mode is enabled
   * @returns {boolean} True if CI mode is enabled
   */
  isCIMode() {
    return this.get('ci.enabled', false) || !!process.env.CI;
  }

  /**
   * Get Docker configuration
   * @returns {Object} Docker configuration
   */
  getDockerConfig() {
    return this.get('docker', {});
  }

  /**
   * Reload configuration
   */
  reload() {
    this.loadConfiguration();
    console.log('Configuration reloaded successfully');
  }

  /**
   * Validate configuration
   * @returns {boolean} True if configuration is valid
   */
  validate() {
    const requiredPaths = [
      'browser.default',
      'aut.base_url',
      'execution.mode'
    ];

    for (const path of requiredPaths) {
      if (!this.get(path)) {
        console.error(`Missing required configuration: ${path}`);
        return false;
      }
    }

    // Validate browser
    const supportedBrowsers = ['chromium', 'firefox', 'webkit', 'chrome', 'msedge'];
    if (!supportedBrowsers.includes(this.getBrowser())) {
      console.error(`Unsupported browser: ${this.getBrowser()}`);
      return false;
    }

    // Validate execution mode
    const supportedModes = ['scenario', 'feature'];
    if (!supportedModes.includes(this.getExecutionMode())) {
      console.error(`Unsupported execution mode: ${this.getExecutionMode()}`);
      return false;
    }

    return true;
  }

  /**
   * Get Playwright project configuration for specific browser
   * @param {string} browserName - Browser name
   * @returns {Object} Playwright project configuration
   */
  getPlaywrightProjectConfig(browserName) {
    const { deviceConfigs } = require('../../playwright.config.js');
    const browserOptions = this.getBrowserOptions(browserName);
    
    let use = {};
    
    // Set device configuration if available
    if (deviceConfigs.desktop[browserName]) {
      use = { ...deviceConfigs.desktop[browserName] };
    }
    
    // Override with custom options
    if (browserOptions.channel) {
      use.channel = browserOptions.channel;
    }
    
    return {
      name: browserName,
      use: {
        ...use,
        headless: this.isHeadless(),
        viewport: this.getViewport(),
        launchOptions: {
          args: browserOptions.args,
          slowMo: browserOptions.slowMo,
        },
      },
    };
  }
}

module.exports = ConfigManager;
