const { Before, After, AfterStep, setDefaultTimeout } = require('@cucumber/cucumber');
const DriverManager = require('../driver/DriverManager');
const MobileDriverManager = require('../driver/MobileDriverManager');
const ConfigManager = require('../config/ConfigManager');
const ScreenshotUtils = require('../utils/ScreenshotUtils');
const Logger = require('../utils/Logger');

// Set default timeout for steps
setDefaultTimeout(60 * 1000); // 60 seconds

const driverManager = DriverManager.getInstance();
const mobileDriverManager = MobileDriverManager.getInstance();
const config = ConfigManager.getInstance();
const logger = Logger.getInstance();

/**
 * Before each scenario hook
 * Initializes drivers and dependencies
 */
Before(async function (scenario) {
  const workerId = this.parameters?.workerId || 'default';
  const scenarioName = scenario.pickle.name;
  
  logger.info(`Starting scenario: '${scenarioName}' on worker: ${workerId}`);
  
  // Determine if this is a mobile scenario
  const isMobileScenario = scenario.pickle.tags.some(tag => 
    tag.name.includes('@mobile') || tag.name.includes('@android') || tag.name.includes('@ios')
  );
  
  try {
    if (isMobileScenario) {
      await initializeMobileDriver(scenario, workerId);
    } else {
      await initializeWebDriver(scenario, workerId);
    }
    
    logger.info(`Scenario setup completed for: '${scenarioName}' on worker: ${workerId}`);
  } catch (error) {
    logger.error(`Failed to setup scenario '${scenarioName}': ${error.message}`);
    throw error;
  }
});

/**
 * After each scenario hook
 * Handles cleanup and reporting
 */
After(async function (scenario) {
  const workerId = this.parameters?.workerId || 'default';
  const scenarioName = scenario.pickle.name;
  const testResult = scenario.result;
  
  logger.info(`Completing scenario: '${scenarioName}' on worker: ${workerId} - Status: ${testResult.status}`);
  
  try {
    // Take screenshot based on scenario status
    await handleScreenshots(scenario, workerId);
    
    // Clean up drivers based on execution mode
    const executionMode = config.getExecutionMode();
    if (executionMode === 'feature') {
      // For feature-level execution, keep driver alive for next scenario in same feature
      logger.debug(`Feature-level execution: keeping driver alive for worker: ${workerId}`);
    } else {
      // For scenario-level execution, quit driver after each scenario
      await cleanupDrivers(workerId);
    }
    
    logger.info(`Scenario cleanup completed for: '${scenarioName}' on worker: ${workerId}`);
  } catch (error) {
    logger.warn(`Error during scenario cleanup: ${error.message}`);
  }
});

/**
 * After each step hook
 * Can be used for step-level screenshots or logging
 */
AfterStep(async function (step) {
  const workerId = this.parameters?.workerId || 'default';
  
  // Optional: Take screenshot after each step (if enabled)
  if (config.get('reporting.screenshots.after_each_step', false)) {
    await takeStepScreenshot(this, workerId);
  }
});

/**
 * Initialize web driver based on scenario tags and configuration
 */
async function initializeWebDriver(scenario, workerId) {
  const browserName = getBrowserFromScenario(scenario);
  
  try {
    await driverManager.initializeDriver(browserName, workerId);
    logger.info(`Web driver initialized: ${browserName} for scenario: ${scenario.pickle.name}`);
    
    // Navigate to base URL if configured
    if (config.get('auto_navigate_to_base_url', true)) {
      await driverManager.navigateToBaseUrl(workerId);
    }
  } catch (error) {
    logger.error(`Failed to initialize web driver for scenario: ${scenario.pickle.name} - ${error.message}`);
    throw new Error('Driver initialization failed');
  }
}

/**
 * Initialize mobile driver based on scenario tags
 */
async function initializeMobileDriver(scenario, workerId) {
  const platform = getMobilePlatformFromScenario(scenario);
  const deviceName = getMobileDeviceFromScenario(scenario);
  
  try {
    if (deviceName && deviceName !== config.getMobileDeviceName()) {
      await mobileDriverManager.initializeMobileDriver(platform, deviceName, workerId);
    } else {
      await mobileDriverManager.initializeMobileDriver(platform, null, workerId);
    }
    
    logger.info(`Mobile driver initialized: ${platform} on device: ${deviceName} for scenario: ${scenario.pickle.name}`);
  } catch (error) {
    logger.error(`Failed to initialize mobile driver for scenario: ${scenario.pickle.name} - ${error.message}`);
    throw new Error('Mobile driver initialization failed');
  }
}

/**
 * Handle screenshots based on scenario status and configuration
 */
async function handleScreenshots(scenario, workerId) {
  if (!config.areScreenshotsEnabled()) {
    return;
  }
  
  const scenarioName = scenario.pickle.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const testResult = scenario.result;
  
  try {
    if (testResult.status === 'FAILED') {
      // Take failure screenshot
      const screenshotUtils = new ScreenshotUtils(workerId);
      const screenshot = await screenshotUtils.takeScreenshotOnFailure(scenarioName, new Error('Scenario failed'));
      
      // Attach screenshot to Cucumber report
      if (screenshot) {
        this.attach(screenshot, 'image/png', 'Failure Screenshot');
      }
    } else if (testResult.status === 'PASSED' && config.areScreenshotsOnPassEnabled()) {
      // Take pass screenshot if enabled
      const screenshotUtils = new ScreenshotUtils(workerId);
      const screenshot = await screenshotUtils.takeScreenshotOnPass(scenarioName);
      
      if (screenshot) {
        this.attach(screenshot, 'image/png', 'Pass Screenshot');
      }
    }
  } catch (error) {
    logger.warn(`Failed to take screenshot: ${error.message}`);
  }
}

/**
 * Take screenshot after each step
 */
async function takeStepScreenshot(context, workerId) {
  try {
    const screenshotUtils = new ScreenshotUtils(workerId);
    const screenshot = await screenshotUtils.takeScreenshotAsBase64();
    
    if (screenshot) {
      context.attach(Buffer.from(screenshot, 'base64'), 'image/png', 'Step Screenshot');
    }
  } catch (error) {
    logger.warn(`Failed to take step screenshot: ${error.message}`);
  }
}

/**
 * Clean up drivers for current worker
 */
async function cleanupDrivers(workerId) {
  try {
    if (driverManager.hasDriver(workerId)) {
      await driverManager.quitDriver(workerId);
    }
    if (mobileDriverManager.hasMobileDriver(workerId)) {
      await mobileDriverManager.quitMobileDriver(workerId);
    }
  } catch (error) {
    logger.warn(`Error during driver cleanup: ${error.message}`);
  }
}

/**
 * Get browser name from scenario tags or configuration
 */
function getBrowserFromScenario(scenario) {
  // Check for browser-specific tags
  for (const tag of scenario.pickle.tags) {
    if (tag.name.includes('chrome')) return 'chrome';
    if (tag.name.includes('firefox')) return 'firefox';
    if (tag.name.includes('edge')) return 'edge';
    if (tag.name.includes('safari')) return 'safari';
  }
  
  // Check environment variable for cross-browser testing
  const browserFromEnv = process.env.BROWSER;
  if (browserFromEnv) {
    return browserFromEnv;
  }
  
  // Use default browser from configuration
  return config.getBrowser();
}

/**
 * Get mobile platform from scenario tags
 */
function getMobilePlatformFromScenario(scenario) {
  for (const tag of scenario.pickle.tags) {
    if (tag.name.includes('android')) return 'Android';
    if (tag.name.includes('ios')) return 'iOS';
  }
  return config.getMobilePlatform();
}

/**
 * Get mobile device name from scenario tags
 */
function getMobileDeviceFromScenario(scenario) {
  // Look for device-specific tags
  for (const tag of scenario.pickle.tags) {
    if (tag.name.startsWith('@device:')) {
      return tag.name.substring(8); // Remove "@device:" prefix
    }
  }
  return config.getMobileDeviceName();
}

module.exports = {
  initializeWebDriver,
  initializeMobileDriver,
  handleScreenshots,
  cleanupDrivers,
  getBrowserFromScenario,
  getMobilePlatformFromScenario,
  getMobileDeviceFromScenario
};
