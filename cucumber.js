// Cucumber.js Configuration File
// Advanced configuration for Playwright Cucumber Framework
// Supports parallel execution, multiple output formats, and custom world parameters

const { setWorldConstructor, setDefaultTimeout } = require('@cucumber/cucumber');
const path = require('path');

// Custom World constructor for shared state across steps
class CustomWorld {
  constructor() {
    // Shared properties across step definitions
    this.playwrightManager = null;
    this.page = null;
    this.context = null;
    this.browser = null;
    this.workerId = null;
    this.testData = null;
    this.logger = null;
    this.screenshotUtils = null;
    this.isMobile = false;
    this.apiResponse = null;
    this.authToken = null;
    this.performanceTimer = null;
    
    // Page object instances
    this.loginPage = null;
    this.dashboardPage = null;
    
    // Test state
    this.testStartTime = Date.now();
    this.scenarioName = null;
    this.featureName = null;
  }

  // Helper method to attach content to Cucumber reports
  attach(data, mediaType, name) {
    if (this.attach) {
      this.attach(data, mediaType, name);
    }
  }

  // Helper method to get test execution duration
  getExecutionDuration() {
    return Date.now() - this.testStartTime;
  }

  // Helper method to set test metadata
  setTestMetadata(feature, scenario) {
    this.featureName = feature;
    this.scenarioName = scenario;
  }
}

// Set the custom world constructor
setWorldConstructor(CustomWorld);

// Set default timeout for all steps (60 seconds)
setDefaultTimeout(60 * 1000);

// Export configuration object
module.exports = {
  // Default configuration
  default: {
    // Require step definitions and hooks
    require: [
      'src/hooks/**/*.js',
      'src/steps/**/*.js'
    ],
    
    // Feature files location
    paths: ['features/**/*.feature'],
    
    // Output formatters
    format: [
      'pretty',
      'json:test-results/cucumber-report.json',
      'html:test-results/cucumber-report.html',
      '@cucumber/html-formatter:test-results/cucumber-html-report.html',
      'usage:test-results/usage-report.txt',
      'junit:test-results/cucumber-junit-report.xml'
    ],
    
    // Formatter options
    formatOptions: {
      snippetInterface: 'async-await',
      snippetSyntax: 'javascript',
      colorsEnabled: true
    },
    
    // Parallel execution
    parallel: parseInt(process.env.PARALLEL_WORKERS) || 1,
    
    // Retry configuration
    retry: parseInt(process.env.RETRY_COUNT) || 1,
    retryTagFilter: '@flaky or @retry',
    
    // World parameters
    worldParameters: {
      timeout: 60000,
      browser: process.env.BROWSER || 'chromium',
      headless: process.env.HEADLESS !== 'false',
      executionMode: process.env.EXECUTION_MODE || 'scenario',
      environment: process.env.ENVIRONMENT || 'test',
      baseUrl: process.env.BASE_URL,
      workerId: process.env.WORKER_ID,
      slowMo: parseInt(process.env.SLOW_MO) || 0
    },
    
    // Don't publish to Cucumber Cloud by default
    publishQuiet: true,
    
    // Fail fast on CI
    failFast: process.env.CI === 'true',
    
    // Strict mode for undefined steps
    strict: true,
    
    // Exit on first failure in CI
    exit: process.env.CI === 'true'
  },

  // Scenario-level parallel configuration
  'scenario-parallel': {
    require: [
      'src/hooks/**/*.js',
      'src/steps/**/*.js'
    ],
    paths: ['features/**/*.feature'],
    format: [
      'pretty',
      'json:test-results/cucumber-report.json',
      'html:test-results/cucumber-report.html',
      '@cucumber/html-formatter:test-results/cucumber-html-report.html'
    ],
    formatOptions: {
      snippetInterface: 'async-await',
      colorsEnabled: true
    },
    parallel: parseInt(process.env.PARALLEL_WORKERS) || 20,
    retry: 1,
    retryTagFilter: '@flaky',
    worldParameters: {
      timeout: 60000,
      executionMode: 'scenario'
    },
    publishQuiet: true
  },

  // Feature-level parallel configuration
  'feature-parallel': {
    require: [
      'src/hooks/**/*.js',
      'src/steps/**/*.js'
    ],
    paths: ['features/**/*.feature'],
    format: [
      'pretty',
      'json:test-results/cucumber-report.json',
      'html:test-results/cucumber-report.html'
    ],
    formatOptions: {
      snippetInterface: 'async-await',
      colorsEnabled: true
    },
    parallel: parseInt(process.env.PARALLEL_WORKERS) || 5,
    retry: 1,
    worldParameters: {
      timeout: 60000,
      executionMode: 'feature'
    },
    publishQuiet: true
  },

  // Smoke tests configuration
  smoke: {
    require: [
      'src/hooks/**/*.js',
      'src/steps/**/*.js'
    ],
    paths: ['features/**/*.feature'],
    tags: '@smoke',
    format: [
      'pretty',
      'json:test-results/smoke-report.json',
      'html:test-results/smoke-report.html'
    ],
    formatOptions: {
      snippetInterface: 'async-await',
      colorsEnabled: true
    },
    parallel: parseInt(process.env.PARALLEL_WORKERS) || 5,
    retry: 2,
    worldParameters: {
      timeout: 30000
    },
    publishQuiet: true
  },

  // Regression tests configuration
  regression: {
    require: [
      'src/hooks/**/*.js',
      'src/steps/**/*.js'
    ],
    paths: ['features/**/*.feature'],
    tags: '@regression',
    format: [
      'pretty',
      'json:test-results/regression-report.json',
      'html:test-results/regression-report.html'
    ],
    formatOptions: {
      snippetInterface: 'async-await',
      colorsEnabled: true
    },
    parallel: parseInt(process.env.PARALLEL_WORKERS) || 10,
    retry: 1,
    worldParameters: {
      timeout: 60000
    },
    publishQuiet: true
  },

  // Mobile tests configuration
  mobile: {
    require: [
      'src/hooks/**/*.js',
      'src/steps/**/*.js'
    ],
    paths: ['features/**/*.feature'],
    tags: '@mobile',
    format: [
      'pretty',
      'json:test-results/mobile-report.json',
      'html:test-results/mobile-report.html'
    ],
    formatOptions: {
      snippetInterface: 'async-await',
      colorsEnabled: true
    },
    parallel: parseInt(process.env.PARALLEL_WORKERS) || 5,
    retry: 2,
    retryTagFilter: '@mobile and @flaky',
    worldParameters: {
      timeout: 90000,
      isMobile: true
    },
    publishQuiet: true
  },

  // API tests configuration
  api: {
    require: [
      'src/hooks/**/*.js',
      'src/steps/**/*.js'
    ],
    paths: ['features/**/*.feature'],
    tags: '@api',
    format: [
      'pretty',
      'json:test-results/api-report.json',
      'html:test-results/api-report.html'
    ],
    formatOptions: {
      snippetInterface: 'async-await',
      colorsEnabled: true
    },
    parallel: parseInt(process.env.PARALLEL_WORKERS) || 15,
    retry: 1,
    worldParameters: {
      timeout: 30000
    },
    publishQuiet: true
  },

  // Cross-browser tests configuration
  'cross-browser': {
    require: [
      'src/hooks/**/*.js',
      'src/steps/**/*.js'
    ],
    paths: ['features/**/*.feature'],
    tags: '@cross-browser',
    format: [
      'pretty',
      'json:test-results/cross-browser-report.json',
      'html:test-results/cross-browser-report.html'
    ],
    formatOptions: {
      snippetInterface: 'async-await',
      colorsEnabled: true
    },
    parallel: parseInt(process.env.PARALLEL_WORKERS) || 3, // Lower for cross-browser
    retry: 2,
    worldParameters: {
      timeout: 60000
    },
    publishQuiet: true
  },

  // Accessibility tests configuration
  accessibility: {
    require: [
      'src/hooks/**/*.js',
      'src/steps/**/*.js'
    ],
    paths: ['features/**/*.feature'],
    tags: '@accessibility',
    format: [
      'pretty',
      'json:test-results/accessibility-report.json',
      'html:test-results/accessibility-report.html'
    ],
    formatOptions: {
      snippetInterface: 'async-await',
      colorsEnabled: true
    },
    parallel: parseInt(process.env.PARALLEL_WORKERS) || 5,
    retry: 1,
    worldParameters: {
      timeout: 45000
    },
    publishQuiet: true
  },

  // Performance tests configuration
  performance: {
    require: [
      'src/hooks/**/*.js',
      'src/steps/**/*.js'
    ],
    paths: ['features/**/*.feature'],
    tags: '@performance',
    format: [
      'pretty',
      'json:test-results/performance-report.json',
      'html:test-results/performance-report.html'
    ],
    formatOptions: {
      snippetInterface: 'async-await',
      colorsEnabled: true
    },
    parallel: parseInt(process.env.PARALLEL_WORKERS) || 3, // Lower for performance tests
    retry: 1,
    worldParameters: {
      timeout: 120000 // Longer timeout for performance tests
    },
    publishQuiet: true
  },

  // Debug configuration (single thread)
  debug: {
    require: [
      'src/hooks/**/*.js',
      'src/steps/**/*.js'
    ],
    paths: ['features/**/*.feature'],
    tags: '@debug',
    format: [
      'pretty',
      'json:test-results/debug-report.json'
    ],
    formatOptions: {
      snippetInterface: 'async-await',
      colorsEnabled: true
    },
    parallel: 1, // Single thread for debugging
    retry: 0,
    worldParameters: {
      timeout: 300000, // 5 minutes for debugging
      slowMo: 1000
    },
    publishQuiet: true
  },

  // CI configuration
  ci: {
    require: [
      'src/hooks/**/*.js',
      'src/steps/**/*.js'
    ],
    paths: ['features/**/*.feature'],
    format: [
      'progress',
      'json:test-results/cucumber-report.json',
      'junit:test-results/cucumber-junit-report.xml'
    ],
    formatOptions: {
      snippetInterface: 'async-await',
      colorsEnabled: false
    },
    parallel: parseInt(process.env.PARALLEL_WORKERS) || 2, // Conservative for CI
    retry: 2,
    worldParameters: {
      timeout: 120000 // Longer timeout for CI
    },
    publishQuiet: true,
    failFast: true,
    exit: true
  }
};

// Environment-specific overrides
const environment = process.env.NODE_ENV || 'test';

// CI-specific configuration
if (process.env.CI === 'true') {
  module.exports.default = {
    ...module.exports.default,
    ...module.exports.ci
  };
}

// Debug mode override
if (process.env.DEBUG === 'true') {
  module.exports.default = {
    ...module.exports.default,
    ...module.exports.debug
  };
}
