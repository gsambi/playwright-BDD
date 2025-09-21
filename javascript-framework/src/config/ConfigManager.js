const fs = require('fs');
const path = require('path');
const yaml = require('yaml');
const _ = require('lodash');

/**
 * Thread-safe Configuration Manager for JavaScript Framework
 * Handles configuration loading from YAML files
 * Supports environment variable overrides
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
      
      console.log('Configuration loaded successfully');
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
    
    if (process.env.HEADLESS) {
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
      this.config.aut.base_url = this.config.aut[`${env}_url`] || this.config.aut.base_url;
    }
    
    // Mobile configuration
    if (process.env.MOBILE_PLATFORM) {
      this.config.mobile.platform = process.env.MOBILE_PLATFORM;
    }
    
    if (process.env.DEVICE_NAME) {
      this.config.mobile.device_name = process.env.DEVICE_NAME;
    }
    
    // Grid configuration
    if (process.env.GRID_ENABLED) {
      this.config.grid.enabled = process.env.GRID_ENABLED === 'true';
    }
    
    if (process.env.GRID_HUB_URL) {
      this.config.grid.hub_url = process.env.GRID_HUB_URL;
    }
  }

  /**
   * Get default configuration
   * @returns {Object} Default configuration object
   */
  getDefaultConfig() {
    return {
      application: {
        name: 'Selenium Cucumber JS Framework',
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
          implicit_wait: 10000,
          explicit_wait: 30000,
          page_load: 60000,
          script_timeout: 30000
        }
      },
      browser: {
        default: 'chrome',
        headless: false,
        maximize: true,
        incognito: false
      },
      aut: {
        base_url: 'https://example.com'
      },
      reporting: {
        screenshots: {
          enabled: true,
          on_failure: true,
          on_pass: false,
          path: 'screenshots'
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
    return this.get('browser.default', 'chrome');
  }

  /**
   * Get base URL
   * @returns {string} Base URL
   */
  getBaseUrl() {
    return this.get('aut.base_url', 'https://example.com');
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
    return this.get('browser.headless', false);
  }

  /**
   * Get implicit wait timeout
   * @returns {number} Implicit wait timeout in milliseconds
   */
  getImplicitWait() {
    return this.get('execution.timeout.implicit_wait', 10000);
  }

  /**
   * Get explicit wait timeout
   * @returns {number} Explicit wait timeout in milliseconds
   */
  getExplicitWait() {
    return this.get('execution.timeout.explicit_wait', 30000);
  }

  /**
   * Get page load timeout
   * @returns {number} Page load timeout in milliseconds
   */
  getPageLoadTimeout() {
    return this.get('execution.timeout.page_load', 60000);
  }

  /**
   * Get mobile platform
   * @returns {string} Mobile platform (Android/iOS)
   */
  getMobilePlatform() {
    return this.get('mobile.platform', 'Android');
  }

  /**
   * Get mobile device name
   * @returns {string} Device name
   */
  getMobileDeviceName() {
    return this.get('mobile.device_name', 'emulator-5554');
  }

  /**
   * Get Appium server URL
   * @returns {string} Appium server URL
   */
  getAppiumServerUrl() {
    return this.get('mobile.appium_server', 'http://localhost:4723');
  }

  /**
   * Check if grid execution is enabled
   * @returns {boolean} True if grid execution is enabled
   */
  isGridEnabled() {
    return this.get('grid.enabled', false);
  }

  /**
   * Get grid hub URL
   * @returns {string} Grid hub URL
   */
  getGridHubUrl() {
    return this.get('grid.hub_url', 'http://localhost:4444/wd/hub');
  }

  /**
   * Check if screenshots are enabled
   * @returns {boolean} True if screenshots are enabled
   */
  areScreenshotsEnabled() {
    return this.get('reporting.screenshots.enabled', true);
  }

  /**
   * Get screenshots path
   * @returns {string} Screenshots path
   */
  getScreenshotsPath() {
    return this.get('reporting.screenshots.path', 'screenshots');
  }

  /**
   * Check if screenshots on failure are enabled
   * @returns {boolean} True if screenshots on failure are enabled
   */
  areScreenshotsOnFailureEnabled() {
    return this.get('reporting.screenshots.on_failure', true);
  }

  /**
   * Check if screenshots on pass are enabled
   * @returns {boolean} True if screenshots on pass are enabled
   */
  areScreenshotsOnPassEnabled() {
    return this.get('reporting.screenshots.on_pass', false);
  }

  /**
   * Get browser options for specific browser
   * @param {string} browserName - Browser name
   * @returns {Array} Browser options
   */
  getBrowserOptions(browserName) {
    return this.get(`browser.browsers.${browserName}.options`, []);
  }

  /**
   * Get mobile capabilities for platform
   * @param {string} platform - Platform (android/ios)
   * @returns {Object} Mobile capabilities
   */
  getMobileCapabilities(platform) {
    return this.get(`mobile.capabilities.${platform.toLowerCase()}`, {});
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
      logFilePath: this.get('logging.log_file_path', 'logs/automation.log')
    };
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

    return true;
  }
}

module.exports = ConfigManager;
