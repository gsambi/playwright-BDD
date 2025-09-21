const fs = require('fs-extra');
const path = require('path');
const PlaywrightManager = require('../driver/PlaywrightManager');
const ConfigManager = require('../config/ConfigManager');
const Logger = require('../utils/Logger');

/**
 * Screenshot Utility class for Playwright Framework
 * Handles screenshot capture for test reporting and debugging
 * Supports parallel execution with unique file naming
 */
class ScreenshotUtils {
  constructor(workerId = 'default') {
    this.workerId = workerId;
    this.playwrightManager = PlaywrightManager.getInstance();
    this.config = ConfigManager.getInstance();
    this.logger = Logger.getInstance();
    this.screenshotPath = this.config.getScreenshotsPath();
    
    this.createScreenshotDirectory();
  }

  /**
   * Create screenshot directory if it doesn't exist
   */
  createScreenshotDirectory() {
    try {
      fs.ensureDirSync(this.screenshotPath);
      this.logger.debug(`Screenshot directory ensured: ${this.screenshotPath}`);
    } catch (error) {
      this.logger.warn(`Failed to create screenshot directory: ${error.message}`);
    }
  }

  /**
   * Take screenshot with current page
   * @param {Object} options - Screenshot options
   * @returns {Promise<Buffer>} Screenshot buffer
   */
  async takeScreenshot(options = {}) {
    if (!this.config.areScreenshotsEnabled()) {
      this.logger.debug('Screenshots are disabled');
      return null;
    }

    try {
      const page = this.playwrightManager.getPage(this.workerId);
      
      const screenshotOptions = {
        fullPage: this.config.isFullPageScreenshot(),
        type: 'png',
        ...options
      };

      const screenshotBuffer = await page.screenshot(screenshotOptions);
      
      this.logger.debug('Screenshot taken successfully', {
        workerId: this.workerId,
        fullPage: screenshotOptions.fullPage,
        size: screenshotBuffer.length
      });

      return screenshotBuffer;
    } catch (error) {
      this.logger.error(`Failed to take screenshot: ${error.message}`);
      return null;
    }
  }

  /**
   * Take screenshot and save to file
   * @param {string} fileName - File name (without extension)
   * @param {Object} options - Screenshot options
   * @returns {Promise<string>} Screenshot file path
   */
  async takeScreenshotToFile(fileName, options = {}) {
    const screenshotBuffer = await this.takeScreenshot(options);
    
    if (!screenshotBuffer) {
      return null;
    }

    const fullFileName = this.generateFileName(fileName);
    const filePath = path.join(this.screenshotPath, fullFileName);

    try {
      await fs.writeFile(filePath, screenshotBuffer);
      this.logger.info(`Screenshot saved: ${filePath}`);
      return filePath;
    } catch (error) {
      this.logger.error(`Failed to save screenshot: ${error.message}`);
      return null;
    }
  }

  /**
   * Take screenshot on test failure
   * @param {string} testName - Test name
   * @param {Error} error - Error that caused failure
   * @returns {Promise<Buffer>} Screenshot buffer
   */
  async takeScreenshotOnFailure(testName, error) {
    if (!this.config.areScreenshotsEnabled() || 
        this.config.getScreenshotMode() === 'off') {
      return null;
    }

    try {
      const fileName = this.generateFileName(`${testName}_failure`);
      const filePath = path.join(this.screenshotPath, fileName);
      
      const screenshotBuffer = await this.takeScreenshot();
      
      if (screenshotBuffer) {
        await fs.writeFile(filePath, screenshotBuffer);
        
        this.logger.info(`Failure screenshot saved: ${filePath}`, {
          testName,
          error: error.message,
          workerId: this.workerId
        });
      }

      return screenshotBuffer;
    } catch (screenshotError) {
      this.logger.error(`Failed to take failure screenshot: ${screenshotError.message}`);
      return null;
    }
  }

  /**
   * Take screenshot on test pass
   * @param {string} testName - Test name
   * @returns {Promise<Buffer>} Screenshot buffer
   */
  async takeScreenshotOnPass(testName) {
    if (!this.config.areScreenshotsEnabled() || 
        !this.config.get('reporting.screenshots.on_pass', false)) {
      return null;
    }

    try {
      const fileName = this.generateFileName(`${testName}_pass`);
      const filePath = path.join(this.screenshotPath, fileName);
      
      const screenshotBuffer = await this.takeScreenshot();
      
      if (screenshotBuffer) {
        await fs.writeFile(filePath, screenshotBuffer);
        
        this.logger.info(`Pass screenshot saved: ${filePath}`, {
          testName,
          workerId: this.workerId
        });
      }

      return screenshotBuffer;
    } catch (error) {
      this.logger.error(`Failed to take pass screenshot: ${error.message}`);
      return null;
    }
  }

  /**
   * Take element screenshot
   * @param {string|Locator} element - Element selector or Playwright locator
   * @param {string} fileName - File name
   * @param {Object} options - Screenshot options
   * @returns {Promise<string>} Screenshot file path
   */
  async takeElementScreenshot(element, fileName, options = {}) {
    if (!this.config.areScreenshotsEnabled()) {
      return null;
    }

    try {
      const page = this.playwrightManager.getPage(this.workerId);
      const locator = typeof element === 'string' ? page.locator(element) : element;
      
      const screenshotOptions = {
        type: 'png',
        ...options
      };

      const screenshotBuffer = await locator.screenshot(screenshotOptions);
      
      const fullFileName = this.generateFileName(`${fileName}_element`);
      const filePath = path.join(this.screenshotPath, fullFileName);

      await fs.writeFile(filePath, screenshotBuffer);
      
      this.logger.info(`Element screenshot saved: ${filePath}`, {
        element: element.toString(),
        workerId: this.workerId
      });

      return filePath;
    } catch (error) {
      this.logger.error(`Failed to take element screenshot: ${error.message}`);
      return null;
    }
  }

  /**
   * Take screenshot with custom viewport
   * @param {Object} viewport - Viewport size {width, height}
   * @param {string} fileName - File name
   * @returns {Promise<string>} Screenshot file path
   */
  async takeScreenshotWithViewport(viewport, fileName) {
    if (!this.config.areScreenshotsEnabled()) {
      return null;
    }

    try {
      const page = this.playwrightManager.getPage(this.workerId);
      
      // Store original viewport
      const originalViewport = page.viewportSize();
      
      // Set new viewport
      await page.setViewportSize(viewport);
      
      // Take screenshot
      const filePath = await this.takeScreenshotToFile(fileName);
      
      // Restore original viewport
      if (originalViewport) {
        await page.setViewportSize(originalViewport);
      }

      this.logger.info(`Viewport screenshot saved: ${filePath}`, {
        viewport,
        workerId: this.workerId
      });

      return filePath;
    } catch (error) {
      this.logger.error(`Failed to take viewport screenshot: ${error.message}`);
      return null;
    }
  }

  /**
   * Take multiple screenshots for different viewports
   * @param {Array} viewports - Array of viewport objects
   * @param {string} baseFileName - Base file name
   * @returns {Promise<Array>} Array of screenshot file paths
   */
  async takeMultiViewportScreenshots(viewports, baseFileName) {
    const screenshots = [];
    
    for (const viewport of viewports) {
      const fileName = `${baseFileName}_${viewport.width}x${viewport.height}`;
      const filePath = await this.takeScreenshotWithViewport(viewport, fileName);
      
      if (filePath) {
        screenshots.push(filePath);
      }
    }

    return screenshots;
  }

  /**
   * Take screenshot comparison (before/after)
   * @param {string} baseFileName - Base file name
   * @param {Function} actionCallback - Action to perform between screenshots
   * @returns {Promise<Object>} Before and after screenshot paths
   */
  async takeComparisonScreenshots(baseFileName, actionCallback) {
    const beforePath = await this.takeScreenshotToFile(`${baseFileName}_before`);
    
    // Perform action
    if (actionCallback) {
      await actionCallback();
    }
    
    const afterPath = await this.takeScreenshotToFile(`${baseFileName}_after`);

    return {
      before: beforePath,
      after: afterPath
    };
  }

  /**
   * Take screenshot with annotation
   * @param {string} fileName - File name
   * @param {Array} annotations - Array of annotation objects {x, y, width, height, text}
   * @returns {Promise<string>} Screenshot file path
   */
  async takeAnnotatedScreenshot(fileName, annotations = []) {
    if (!this.config.areScreenshotsEnabled()) {
      return null;
    }

    try {
      const page = this.playwrightManager.getPage(this.workerId);
      
      // Add annotations to page
      await page.evaluate((annotationsData) => {
        annotationsData.forEach((annotation, index) => {
          const div = document.createElement('div');
          div.id = `annotation-${index}`;
          div.style.position = 'absolute';
          div.style.left = `${annotation.x}px`;
          div.style.top = `${annotation.y}px`;
          div.style.width = `${annotation.width || 100}px`;
          div.style.height = `${annotation.height || 30}px`;
          div.style.backgroundColor = 'red';
          div.style.color = 'white';
          div.style.fontSize = '12px';
          div.style.padding = '5px';
          div.style.zIndex = '9999';
          div.style.border = '2px solid red';
          div.textContent = annotation.text || '';
          document.body.appendChild(div);
        });
      }, annotations);

      // Take screenshot
      const filePath = await this.takeScreenshotToFile(fileName);

      // Remove annotations
      await page.evaluate((annotationsLength) => {
        for (let i = 0; i < annotationsLength; i++) {
          const element = document.getElementById(`annotation-${i}`);
          if (element) {
            element.remove();
          }
        }
      }, annotations.length);

      return filePath;
    } catch (error) {
      this.logger.error(`Failed to take annotated screenshot: ${error.message}`);
      return null;
    }
  }

  /**
   * Generate unique file name for screenshot
   * @param {string} baseName - Base name for the file
   * @returns {string} Generated file name
   */
  generateFileName(baseName) {
    const timestamp = new Date().toISOString()
      .replace(/[:.]/g, '-')
      .replace(/T/, '_')
      .split('.')[0]; // Remove milliseconds
    
    // Sanitize base name for file system
    const sanitizedBaseName = baseName.replace(/[^a-zA-Z0-9._-]/g, '_');
    
    return `${sanitizedBaseName}_${timestamp}_${this.workerId}.png`;
  }

  /**
   * Clean up old screenshots
   * @param {number} daysToKeep - Number of days to keep screenshots
   * @returns {Promise<number>} Number of files deleted
   */
  async cleanupOldScreenshots(daysToKeep = 7) {
    try {
      if (!fs.existsSync(this.screenshotPath)) {
        return 0;
      }

      const files = await fs.readdir(this.screenshotPath);
      const cutoff = Date.now() - (daysToKeep * 24 * 60 * 60 * 1000);
      let deletedCount = 0;

      for (const file of files) {
        const filePath = path.join(this.screenshotPath, file);
        const stats = await fs.stat(filePath);

        if (stats.isFile() && file.endsWith('.png') && stats.mtime.getTime() < cutoff) {
          try {
            await fs.unlink(filePath);
            deletedCount++;
          } catch (error) {
            this.logger.warn(`Failed to delete screenshot: ${filePath}`, { error: error.message });
          }
        }
      }

      if (deletedCount > 0) {
        this.logger.info(`Cleaned up ${deletedCount} old screenshots older than ${daysToKeep} days`);
      }

      return deletedCount;
    } catch (error) {
      this.logger.error(`Error during screenshot cleanup: ${error.message}`);
      return 0;
    }
  }

  /**
   * Get screenshot directory path
   * @returns {string} Screenshot directory path
   */
  getScreenshotPath() {
    return this.screenshotPath;
  }

  /**
   * Check if screenshots are enabled
   * @returns {boolean} True if screenshots are enabled
   */
  areScreenshotsEnabled() {
    return this.config.areScreenshotsEnabled();
  }

  /**
   * Get screenshot metadata
   * @param {string} filePath - Screenshot file path
   * @returns {Promise<Object>} Screenshot metadata
   */
  async getScreenshotMetadata(filePath) {
    try {
      if (!fs.existsSync(filePath)) {
        return null;
      }

      const stats = await fs.stat(filePath);
      const fileName = path.basename(filePath);
      
      return {
        fileName,
        filePath,
        size: stats.size,
        created: stats.birthtime,
        modified: stats.mtime,
        sizeFormatted: this.formatFileSize(stats.size)
      };
    } catch (error) {
      this.logger.error(`Failed to get screenshot metadata: ${error.message}`);
      return null;
    }
  }

  /**
   * Format file size in human readable format
   * @param {number} bytes - File size in bytes
   * @returns {string} Formatted file size
   */
  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Create screenshot directory structure for organized storage
   * @param {string} testSuite - Test suite name
   * @param {string} testCase - Test case name
   * @returns {string} Created directory path
   */
  createOrganizedDirectory(testSuite, testCase) {
    const organizedPath = path.join(
      this.screenshotPath,
      testSuite,
      testCase,
      new Date().toISOString().split('T')[0] // YYYY-MM-DD
    );

    try {
      fs.ensureDirSync(organizedPath);
      return organizedPath;
    } catch (error) {
      this.logger.warn(`Failed to create organized directory: ${error.message}`);
      return this.screenshotPath;
    }
  }

  /**
   * Take screenshot with automatic retry on failure
   * @param {Object} options - Screenshot options
   * @param {number} maxRetries - Maximum number of retries
   * @returns {Promise<Buffer>} Screenshot buffer
   */
  async takeScreenshotWithRetry(options = {}, maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const screenshot = await this.takeScreenshot(options);
        
        if (screenshot) {
          if (attempt > 1) {
            this.logger.info(`Screenshot taken successfully on attempt ${attempt}`);
          }
          return screenshot;
        }
      } catch (error) {
        this.logger.warn(`Screenshot attempt ${attempt} failed: ${error.message}`);
        
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt)); // Exponential backoff
        }
      }
    }

    this.logger.error(`Failed to take screenshot after ${maxRetries} attempts`);
    return null;
  }
}

module.exports = ScreenshotUtils;
