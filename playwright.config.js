const { defineConfig, devices } = require('@playwright/test');

/**
 * Playwright Configuration for Cucumber BDD Framework
 * Supports parallel execution, cross-browser testing, and mobile emulation
 */
module.exports = defineConfig({
  // Global test directory
  testDir: './features',
  
  // Global timeout for each test
  timeout: 60 * 1000,
  
  // Expect timeout
  expect: {
    timeout: 30 * 1000,
  },
  
  // Fail the build on CI if you accidentally left test.only in the source code
  forbidOnly: !!process.env.CI,
  
  // Retry on CI only
  retries: process.env.CI ? 2 : 1,
  
  // Opt out of parallel tests for cucumber (handled by cucumber-js)
  workers: process.env.CI ? 2 : undefined,
  
  // Reporter configuration
  reporter: [
    ['html', { outputFolder: 'test-results/playwright-report' }],
    ['json', { outputFile: 'test-results/playwright-results.json' }],
    ['junit', { outputFile: 'test-results/playwright-results.xml' }],
    ['line'],
    ...(process.env.CI ? [['github']] : []),
  ],
  
  // Global setup and teardown
  globalSetup: './src/setup/global-setup.js',
  globalTeardown: './src/setup/global-teardown.js',
  
  // Shared settings for all the projects below
  use: {
    // Base URL for all tests
    baseURL: process.env.BASE_URL || 'https://example.com',
    
    // Browser context options
    headless: process.env.HEADLESS !== 'false',
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
    
    // Collect trace when retrying the failed test
    trace: 'on-first-retry',
    
    // Capture screenshot on failure
    screenshot: 'only-on-failure',
    
    // Record video on failure
    video: 'retain-on-failure',
    
    // Timeout for actions
    actionTimeout: 30 * 1000,
    navigationTimeout: 60 * 1000,
    
    // Slow motion for debugging
    launchOptions: {
      slowMo: parseInt(process.env.SLOW_MO) || 0,
    },
  },
  
  // Configure projects for major browsers
  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        channel: 'chrome'
      },
    },
    
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    
    {
      name: 'chrome',
      use: { 
        ...devices['Desktop Chrome'],
        channel: 'chrome'
      },
    },
    
    {
      name: 'msedge',
      use: { 
        ...devices['Desktop Chrome'],
        channel: 'msedge'
      },
    },

    // Mobile browsers
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
    
    {
      name: 'Mobile Safari Landscape',
      use: { ...devices['iPhone 12 landscape'] },
    },
    
    // Tablet browsers
    {
      name: 'Tablet Chrome',
      use: { ...devices['Galaxy Tab S4'] },
    },
    
    {
      name: 'iPad',
      use: { ...devices['iPad Pro'] },
    },
    
    // High DPI displays
    {
      name: 'Desktop Chrome HiDPI',
      use: { 
        ...devices['Desktop Chrome HiDPI'],
      },
    },
    
    // Custom mobile devices
    {
      name: 'Android Phone',
      use: {
        ...devices['Galaxy S9+'],
        userAgent: 'Mozilla/5.0 (Linux; Android 10; SM-G975F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.120 Mobile Safari/537.36'
      },
    },
    
    {
      name: 'iPhone',
      use: {
        ...devices['iPhone 13'],
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1'
      },
    },
  ],
  
  // Output directory
  outputDir: 'test-results/',
  
  // Directory for storing test artifacts
  testResults: 'test-results/',
  
  // Global test timeout
  globalTimeout: 60 * 60 * 1000, // 1 hour
  
  // Whether to preserve output between runs
  preserveOutput: 'failures-only',
  
  // Web server configuration (for local testing)
  webServer: process.env.START_LOCAL_SERVER ? {
    command: 'npm start',
    port: 3000,
    timeout: 120 * 1000,
    reuseExistingServer: !process.env.CI,
  } : undefined,
  
  // Metadata
  metadata: {
    'Test Environment': process.env.ENVIRONMENT || 'test',
    'Browser': process.env.BROWSER || 'chromium',
    'Execution Mode': process.env.EXECUTION_MODE || 'scenario',
    'Parallel Workers': process.env.PARALLEL_WORKERS || '1',
    'Headless': process.env.HEADLESS || 'true',
  },
});

// Export specific device configurations for programmatic use
module.exports.deviceConfigs = {
  desktop: {
    chromium: devices['Desktop Chrome'],
    firefox: devices['Desktop Firefox'],
    webkit: devices['Desktop Safari'],
  },
  mobile: {
    android: devices['Pixel 5'],
    ios: devices['iPhone 12'],
  },
  tablet: {
    android: devices['Galaxy Tab S4'],
    ios: devices['iPad Pro'],
  },
};