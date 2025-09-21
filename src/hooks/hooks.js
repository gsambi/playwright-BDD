const { Before, After, AfterStep, BeforeAll, AfterAll, setDefaultTimeout } = require('@cucumber/cucumber');
const PlaywrightManager = require('../driver/PlaywrightManager');
const ConfigManager = require('../config/ConfigManager');
const TestDataManager = require('../data/TestDataManager');
const ScreenshotUtils = require('../utils/ScreenshotUtils');
const Logger = require('../utils/Logger');

// Set default timeout for steps
setDefaultTimeout(60 * 1000); // 60 seconds

const playwrightManager = PlaywrightManager.getInstance();
const config = ConfigManager.getInstance();
const testDataManager = TestDataManager.getInstance();
const logger = Logger.getInstance();

/**
 * Global setup before all tests
 */
BeforeAll(async function() {
  logger.info('=== Playwright Cucumber Test Suite Started ===');
  logger.info(`Execution Mode: ${config.getExecutionMode()}`);
  logger.info(`Browser: ${config.getBrowser()}`);
  logger.info(`Headless: ${config.isHeadless()}`);
  logger.info(`Base URL: ${config.getBaseUrl()}`);
  logger.info(`Parallel Workers: ${config.getWorkerCount()}`);

  // Validate configuration
  if (!config.validate()) {
    throw new Error('Invalid configuration detected');
  }

  // Clean up old logs if configured
  if (config.get('logging.cleanup_old_logs', false)) {
    logger.cleanupOldLogs(7); // Keep logs for 7 days
  }
});

/**
 * Global cleanup after all tests
 */
AfterAll(async function() {
  try {
    // Close all browsers
    await playwrightManager.closeAllBrowsers();
    
    // Get final metrics
    const activeBrowsers = playwrightManager.getActiveBrowserCount();
    
    logger.info(`Active browsers after cleanup: ${activeBrowsers}`);
    logger.info('=== Playwright Cucumber Test Suite Completed ===');
    
    // Flush logs
    await logger.flush();
  } catch (error) {
    logger.error(`Error during global cleanup: ${error.message}`);
  }
});

/**
 * Before each scenario hook
 * Initializes browser and dependencies
 */
Before(async function(scenario) {
  const workerId = this.parameters?.workerId || getWorkerIdFromScenario(scenario);
  const scenarioName = scenario.pickle.name;
  const tags = scenario.pickle.tags.map(tag => tag.name);
  
  // Create context logger for this scenario
  this.logger = logger.withContext(workerId, scenarioName);
  this.workerId = workerId;
  
  this.logger.info(`Starting scenario: '${scenarioName}'`, { tags });
  
  // Determine browser and device configuration
  const browserConfig = getBrowserConfigFromTags(tags);
  const mobileConfig = getMobileConfigFromTags(tags);
  
  try {
    if (mobileConfig.isMobile) {
      // Initialize mobile browser
      await initializeMobileBrowser(mobileConfig, workerId);
    } else {
      // Initialize desktop browser
      await initializeDesktopBrowser(browserConfig, workerId);
    }
    
    // Store page reference for step definitions
    this.page = playwrightManager.getPage(workerId);
    this.context = playwrightManager.getContext(workerId);
    
    // Initialize screenshot utility
    this.screenshotUtils = new ScreenshotUtils(workerId);
    
    // Set up test data for this worker
    this.testData = testDataManager.getDataForWorker('', workerId);
    
    this.logger.info(`Scenario setup completed`, { 
      browser: browserConfig.browser,
      isMobile: mobileConfig.isMobile,
      device: mobileConfig.device
    });
    
  } catch (error) {
    this.logger.error(`Failed to setup scenario: ${error.message}`, { error: error.stack });
    throw error;
  }
});

/**
 * After each scenario hook
 * Handles cleanup and reporting
 */
After(async function(scenario) {
  const workerId = this.workerId || 'default';
  const scenarioName = scenario.pickle.name;
  const testResult = scenario.result;
  
  this.logger.info(`Completing scenario: '${scenarioName}'`, { 
    status: testResult.status,
    duration: testResult.duration?.nanos ? testResult.duration.nanos / 1000000 : 0
  });
  
  try {
    // Take screenshot based on scenario status and configuration
    await handleScreenshots(this, scenario, workerId);
    
    // Save trace if enabled and scenario failed
    await handleTraces(this, scenario, workerId);
    
    // Clean up based on execution mode
    const executionMode = config.getExecutionMode();
    if (executionMode === 'feature') {
      // For feature-level execution, keep browser alive for next scenario in same feature
      this.logger.debug('Feature-level execution: keeping browser alive');
    } else {
      // For scenario-level execution, close browser after each scenario
      await cleanupBrowser(workerId);
    }
    
    // Log test result
    logger.testResult(
      scenarioName, 
      testResult.status, 
      testResult.duration?.nanos ? testResult.duration.nanos / 1000000 : 0,
      { workerId, tags: scenario.pickle.tags.map(tag => tag.name) }
    );
    
  } catch (error) {
    this.logger.error(`Error during scenario cleanup: ${error.message}`, { error: error.stack });
  }
});

/**
 * After each step hook
 * Can be used for step-level screenshots or logging
 */
AfterStep(async function(step) {
  const workerId = this.workerId || 'default';
  const stepText = step.pickleStep.text;
  
  // Log step execution
  this.logger.step(stepText, 'completed');
  
  // Take screenshot after each step if configured
  if (config.get('reporting.screenshots.after_each_step', false)) {
    await takeStepScreenshot(this, workerId, stepText);
  }
  
  // Optional: Wait for animations to complete
  if (config.get('performance.wait_for_animations', false)) {
    await this.page.waitForTimeout(300);
  }
});

/**
 * Initialize desktop browser based on configuration
 */
async function initializeDesktopBrowser(browserConfig, workerId) {
  const browserName = browserConfig.browser || config.getBrowser();
  
  await playwrightManager.initializeBrowser(browserName, workerId);
  logger.info(`Desktop browser initialized: ${browserName} for worker: ${workerId}`);
  
  // Navigate to base URL if configured
  if (config.get('auto_navigate_to_base_url', true)) {
    await playwrightManager.navigateToBaseUrl(workerId);
  }
}

/**
 * Initialize mobile browser based on configuration
 */
async function initializeMobileBrowser(mobileConfig, workerId) {
  const deviceType = mobileConfig.device || 'android';
  
  await playwrightManager.initializeMobileBrowser(deviceType, workerId);
  logger.info(`Mobile browser initialized: ${deviceType} for worker: ${workerId}`);
  
  // Navigate to base URL if configured
  if (config.get('auto_navigate_to_base_url', true)) {
    await playwrightManager.navigateToBaseUrl(workerId);
  }
}

/**
 * Handle screenshots based on scenario status and configuration
 */
async function handleScreenshots(context, scenario, workerId) {
  if (!config.areScreenshotsEnabled()) {
    return;
  }
  
  const scenarioName = scenario.pickle.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const testResult = scenario.result;
  
  try {
    let screenshotBuffer = null;
    
    if (testResult.status === 'FAILED') {
      // Take failure screenshot
      screenshotBuffer = await context.screenshotUtils.takeScreenshotOnFailure(
        scenarioName, 
        new Error('Scenario failed')
      );
      context.logger.screenshot(`failure_${scenarioName}`, 'scenario failed');
      
    } else if (testResult.status === 'PASSED' && config.get('reporting.screenshots.on_pass', false)) {
      // Take pass screenshot if enabled
      screenshotBuffer = await context.screenshotUtils.takeScreenshotOnPass(scenarioName);
      context.logger.screenshot(`pass_${scenarioName}`, 'scenario passed');
    }
    
    // Attach screenshot to Cucumber report
    if (screenshotBuffer) {
      context.attach(screenshotBuffer, 'image/png', `Screenshot - ${testResult.status}`);
    }
    
  } catch (error) {
    context.logger.warn(`Failed to take screenshot: ${error.message}`);
  }
}

/**
 * Handle trace collection
 */
async function handleTraces(context, scenario, workerId) {
  if (!config.areTracesEnabled()) {
    return;
  }
  
  const testResult = scenario.result;
  const traceMode = config.getTraceMode();
  
  // Save trace based on mode and result
  const shouldSaveTrace = 
    traceMode === 'on' ||
    (traceMode === 'retain-on-failure' && testResult.status === 'FAILED') ||
    (traceMode === 'on-first-retry' && scenario.result.retried);
  
  if (shouldSaveTrace) {
    try {
      const tracePath = `test-results/traces/${Date.now()}_${workerId}_${scenario.pickle.name.replace(/[^a-zA-Z0-9._-]/g, '_')}.zip`;
      await context.context.tracing.stop({ path: tracePath });
      
      context.logger.info(`Trace saved: ${tracePath}`);
      
      // Restart tracing for next scenario
      if (config.getExecutionMode() === 'feature') {
        await context.context.tracing.start({
          screenshots: true,
          snapshots: true,
          sources: true
        });
      }
      
    } catch (error) {
      context.logger.warn(`Failed to save trace: ${error.message}`);
    }
  }
}

/**
 * Take screenshot after each step
 */
async function takeStepScreenshot(context, workerId, stepText) {
  try {
    const screenshotBuffer = await context.screenshotUtils.takeScreenshot();
    if (screenshotBuffer) {
      const stepName = stepText.replace(/[^a-zA-Z0-9._-]/g, '_').substring(0, 50);
      context.attach(screenshotBuffer, 'image/png', `Step: ${stepName}`);
      context.logger.screenshot(`step_${stepName}`, 'after step');
    }
  } catch (error) {
    context.logger.warn(`Failed to take step screenshot: ${error.message}`);
  }
}

/**
 * Clean up browser for specific worker
 */
async function cleanupBrowser(workerId) {
  try {
    await playwrightManager.closeBrowser(workerId);
    logger.info(`Browser cleaned up for worker: ${workerId}`);
  } catch (error) {
    logger.warn(`Error during browser cleanup for worker ${workerId}: ${error.message}`);
  }
}

/**
 * Get worker ID from scenario (for parallel execution)
 */
function getWorkerIdFromScenario(scenario) {
  // Use scenario location as unique identifier for worker assignment
  const location = scenario.pickle.uri + ':' + scenario.pickle.astNodeIds[0];
  const hash = location.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0);
    return a & a;
  }, 0);
  
  return `worker_${Math.abs(hash) % config.getWorkerCount()}`;
}

/**
 * Get browser configuration from scenario tags
 */
function getBrowserConfigFromTags(tags) {
  const browserConfig = {
    browser: config.getBrowser()
  };
  
  // Check for browser-specific tags
  for (const tag of tags) {
    if (tag.includes('@chromium')) browserConfig.browser = 'chromium';
    if (tag.includes('@firefox')) browserConfig.browser = 'firefox';
    if (tag.includes('@webkit')) browserConfig.browser = 'webkit';
    if (tag.includes('@chrome')) browserConfig.browser = 'chrome';
    if (tag.includes('@msedge')) browserConfig.browser = 'msedge';
  }
  
  // Check environment variable for cross-browser testing
  const browserFromEnv = process.env.BROWSER;
  if (browserFromEnv) {
    browserConfig.browser = browserFromEnv;
  }
  
  return browserConfig;
}

/**
 * Get mobile configuration from scenario tags
 */
function getMobileConfigFromTags(tags) {
  const mobileConfig = {
    isMobile: false,
    device: null
  };
  
  // Check for mobile tags
  for (const tag of tags) {
    if (tag.includes('@mobile')) {
      mobileConfig.isMobile = true;
    }
    if (tag.includes('@android')) {
      mobileConfig.isMobile = true;
      mobileConfig.device = 'android';
    }
    if (tag.includes('@ios')) {
      mobileConfig.isMobile = true;
      mobileConfig.device = 'ios';
    }
    if (tag.includes('@tablet')) {
      mobileConfig.isMobile = true;
      if (tag.includes('@android')) {
        mobileConfig.device = 'tablet_android';
      } else if (tag.includes('@ios')) {
        mobileConfig.device = 'tablet_ios';
      } else {
        mobileConfig.device = 'tablet_android'; // Default tablet
      }
    }
    
    // Device-specific tags
    if (tag.startsWith('@device:')) {
      mobileConfig.isMobile = true;
      mobileConfig.device = tag.substring(8); // Remove "@device:" prefix
    }
  }
  
  return mobileConfig;
}

/**
 * Set up performance monitoring for scenario
 */
async function setupPerformanceMonitoring(context, scenario) {
  if (!scenario.pickle.tags.some(tag => tag.name.includes('@performance'))) {
    return;
  }
  
  // Start performance monitoring
  context.performanceTimer = logger.startTimer(`scenario_${scenario.pickle.name}`);
  
  // Set up page metrics collection
  await context.page.route('**/*', (route) => {
    const request = route.request();
    const startTime = Date.now();
    
    route.continue().then(() => {
      const endTime = Date.now();
      logger.performance(`request_${request.url()}`, endTime - startTime, 'ms', {
        method: request.method(),
        url: request.url(),
        resourceType: request.resourceType()
      });
    });
  });
}

module.exports = {
  initializeDesktopBrowser,
  initializeMobileBrowser,
  handleScreenshots,
  handleTraces,
  cleanupBrowser,
  getBrowserConfigFromTags,
  getMobileConfigFromTags
};
