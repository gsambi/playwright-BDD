const winston = require('winston');
const path = require('path');
const fs = require('fs-extra');
const ConfigManager = require('../config/ConfigManager');

/**
 * Singleton Logger utility using Winston for Playwright Framework
 * Provides structured logging for the automation framework
 */
class Logger {
  constructor() {
    this.config = ConfigManager.getInstance();
    this.logger = null;
    this.initializeLogger();
  }

  /**
   * Get singleton instance
   * @returns {Logger} Logger instance
   */
  static getInstance() {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  /**
   * Initialize Winston logger with configuration
   */
  initializeLogger() {
    const loggingConfig = this.config.getLoggingConfig();
    const logDir = path.dirname(loggingConfig.logFilePath);

    // Ensure log directory exists
    fs.ensureDirSync(logDir);

    const transports = [];

    // Console transport
    if (loggingConfig.consoleOutput) {
      transports.push(
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.colorize({ all: true }),
            winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
            winston.format.errors({ stack: true }),
            winston.format.printf(({ timestamp, level, message, stack, ...meta }) => {
              const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
              const stackStr = stack ? `\n${stack}` : '';
              return `${timestamp} [${level}]: ${message}${metaStr}${stackStr}`;
            })
          )
        })
      );
    }

    // File transport
    if (loggingConfig.fileOutput) {
      transports.push(
        new winston.transports.File({
          filename: loggingConfig.logFilePath,
          format: winston.format.combine(
            winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
            winston.format.errors({ stack: true }),
            winston.format.json()
          ),
          maxsize: 10 * 1024 * 1024, // 10MB
          maxFiles: 5,
          tailable: true
        })
      );

      // Separate error log file
      transports.push(
        new winston.transports.File({
          filename: loggingConfig.logFilePath.replace('.log', '-error.log'),
          level: 'error',
          format: winston.format.combine(
            winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
            winston.format.errors({ stack: true }),
            winston.format.json()
          ),
          maxsize: 10 * 1024 * 1024, // 10MB
          maxFiles: 5,
          tailable: true
        })
      );
    }

    // Create logger instance
    this.logger = winston.createLogger({
      level: loggingConfig.level,
      format: winston.format.combine(
        winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        winston.format.errors({ stack: true }),
        winston.format.metadata({ fillExcept: ['message', 'level', 'timestamp'] })
      ),
      transports,
      exitOnError: false,
      handleExceptions: true,
      handleRejections: true
    });

    // Handle uncaught exceptions and unhandled rejections
    this.logger.exceptions.handle(
      new winston.transports.File({ 
        filename: loggingConfig.logFilePath.replace('.log', '-exceptions.log') 
      })
    );

    this.logger.rejections.handle(
      new winston.transports.File({ 
        filename: loggingConfig.logFilePath.replace('.log', '-rejections.log') 
      })
    );
  }

  /**
   * Add context to log messages
   * @param {string} workerId - Worker ID for parallel execution
   * @param {string} testName - Current test name
   * @returns {Object} Logger instance with context
   */
  withContext(workerId = null, testName = null) {
    const context = {};
    
    if (workerId) {
      context.workerId = workerId;
    }
    
    if (testName) {
      context.testName = testName;
    }
    
    context.threadId = process.pid;
    context.timestamp = new Date().toISOString();
    
    return {
      info: (message, meta = {}) => this.info(message, { ...context, ...meta }),
      debug: (message, meta = {}) => this.debug(message, { ...context, ...meta }),
      warn: (message, meta = {}) => this.warn(message, { ...context, ...meta }),
      error: (message, meta = {}) => this.error(message, { ...context, ...meta }),
      verbose: (message, meta = {}) => this.verbose(message, { ...context, ...meta }),
      silly: (message, meta = {}) => this.silly(message, { ...context, ...meta })
    };
  }

  /**
   * Log info message
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  info(message, meta = {}) {
    this.logger.info(message, this.enrichMeta(meta));
  }

  /**
   * Log debug message
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  debug(message, meta = {}) {
    this.logger.debug(message, this.enrichMeta(meta));
  }

  /**
   * Log warning message
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  warn(message, meta = {}) {
    this.logger.warn(message, this.enrichMeta(meta));
  }

  /**
   * Log error message
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  error(message, meta = {}) {
    this.logger.error(message, this.enrichMeta(meta));
  }

  /**
   * Log verbose message
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  verbose(message, meta = {}) {
    this.logger.verbose(message, this.enrichMeta(meta));
  }

  /**
   * Log silly message
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  silly(message, meta = {}) {
    this.logger.silly(message, this.enrichMeta(meta));
  }

  /**
   * Log test step information
   * @param {string} stepName - Step name
   * @param {string} action - Action performed
   * @param {Object} meta - Additional metadata
   */
  step(stepName, action, meta = {}) {
    this.info(`Step: ${stepName} - ${action}`, {
      ...meta,
      type: 'step',
      step: stepName,
      action: action
    });
  }

  /**
   * Log test assertion information
   * @param {string} assertion - Assertion description
   * @param {boolean} result - Assertion result
   * @param {Object} meta - Additional metadata
   */
  assertion(assertion, result, meta = {}) {
    const level = result ? 'info' : 'error';
    this.logger[level](`Assertion: ${assertion} - ${result ? 'PASSED' : 'FAILED'}`, {
      ...meta,
      type: 'assertion',
      assertion: assertion,
      result: result
    });
  }

  /**
   * Log API request/response information
   * @param {string} method - HTTP method
   * @param {string} url - Request URL
   * @param {number} statusCode - Response status code
   * @param {number} responseTime - Response time in milliseconds
   * @param {Object} meta - Additional metadata
   */
  api(method, url, statusCode, responseTime, meta = {}) {
    const level = statusCode >= 400 ? 'warn' : 'info';
    this.logger[level](`API ${method} ${url} - ${statusCode} (${responseTime}ms)`, {
      ...meta,
      type: 'api',
      method: method,
      url: url,
      statusCode: statusCode,
      responseTime: responseTime
    });
  }

  /**
   * Log browser action information
   * @param {string} action - Browser action
   * @param {string} element - Element selector or description
   * @param {Object} meta - Additional metadata
   */
  browserAction(action, element, meta = {}) {
    this.debug(`Browser Action: ${action} on ${element}`, {
      ...meta,
      type: 'browser_action',
      action: action,
      element: element
    });
  }

  /**
   * Log performance metrics
   * @param {string} metric - Metric name
   * @param {number} value - Metric value
   * @param {string} unit - Metric unit
   * @param {Object} meta - Additional metadata
   */
  performance(metric, value, unit = 'ms', meta = {}) {
    this.info(`Performance: ${metric} = ${value}${unit}`, {
      ...meta,
      type: 'performance',
      metric: metric,
      value: value,
      unit: unit
    });
  }

  /**
   * Log screenshot information
   * @param {string} screenshotPath - Screenshot file path
   * @param {string} reason - Reason for screenshot
   * @param {Object} meta - Additional metadata
   */
  screenshot(screenshotPath, reason, meta = {}) {
    this.info(`Screenshot taken: ${screenshotPath} - ${reason}`, {
      ...meta,
      type: 'screenshot',
      screenshotPath: screenshotPath,
      reason: reason
    });
  }

  /**
   * Log test result information
   * @param {string} testName - Test name
   * @param {string} status - Test status (passed/failed/skipped)
   * @param {number} duration - Test duration in milliseconds
   * @param {Object} meta - Additional metadata
   */
  testResult(testName, status, duration, meta = {}) {
    const level = status === 'failed' ? 'error' : 'info';
    this.logger[level](`Test Result: ${testName} - ${status.toUpperCase()} (${duration}ms)`, {
      ...meta,
      type: 'test_result',
      testName: testName,
      status: status,
      duration: duration
    });
  }

  /**
   * Log configuration information
   * @param {string} configKey - Configuration key
   * @param {*} configValue - Configuration value
   * @param {Object} meta - Additional metadata
   */
  config(configKey, configValue, meta = {}) {
    this.debug(`Config: ${configKey} = ${JSON.stringify(configValue)}`, {
      ...meta,
      type: 'config',
      configKey: configKey,
      configValue: configValue
    });
  }

  /**
   * Log parallel execution information
   * @param {string} workerId - Worker ID
   * @param {string} action - Action performed
   * @param {Object} meta - Additional metadata
   */
  parallel(workerId, action, meta = {}) {
    this.info(`Worker ${workerId}: ${action}`, {
      ...meta,
      type: 'parallel',
      workerId: workerId,
      action: action
    });
  }

  /**
   * Enrich metadata with common information
   * @param {Object} meta - Original metadata
   * @returns {Object} Enriched metadata
   */
  enrichMeta(meta) {
    return {
      ...meta,
      pid: process.pid,
      memory: process.memoryUsage(),
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Create a child logger with additional context
   * @param {Object} context - Additional context to add to all logs
   * @returns {Logger} Child logger instance
   */
  child(context) {
    const childLogger = Object.create(this);
    const originalEnrichMeta = this.enrichMeta.bind(this);
    
    childLogger.enrichMeta = (meta) => {
      return originalEnrichMeta({ ...context, ...meta });
    };
    
    return childLogger;
  }

  /**
   * Set log level dynamically
   * @param {string} level - Log level (error, warn, info, debug, verbose, silly)
   */
  setLevel(level) {
    this.logger.level = level;
    this.info(`Log level changed to: ${level}`);
  }

  /**
   * Get current log level
   * @returns {string} Current log level
   */
  getLevel() {
    return this.logger.level;
  }

  /**
   * Start timing operation
   * @param {string} label - Timer label
   * @returns {Object} Timer object with end() method
   */
  startTimer(label) {
    const startTime = Date.now();
    
    return {
      end: (meta = {}) => {
        const duration = Date.now() - startTime;
        this.performance(label, duration, 'ms', meta);
        return duration;
      }
    };
  }

  /**
   * Log with custom level
   * @param {string} level - Log level
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  log(level, message, meta = {}) {
    this.logger.log(level, message, this.enrichMeta(meta));
  }

  /**
   * Clean up old log files
   * @param {number} daysToKeep - Number of days to keep log files
   */
  cleanupOldLogs(daysToKeep = 30) {
    const loggingConfig = this.config.getLoggingConfig();
    const logDir = path.dirname(loggingConfig.logFilePath);
    
    if (!fs.existsSync(logDir)) {
      return;
    }
    
    const files = fs.readdirSync(logDir);
    const cutoff = Date.now() - (daysToKeep * 24 * 60 * 60 * 1000);
    let deletedCount = 0;
    
    files.forEach(file => {
      const filePath = path.join(logDir, file);
      const stats = fs.statSync(filePath);
      
      if (stats.isFile() && file.endsWith('.log') && stats.mtime.getTime() < cutoff) {
        try {
          fs.unlinkSync(filePath);
          deletedCount++;
        } catch (error) {
          this.warn(`Failed to delete old log file: ${filePath}`, { error: error.message });
        }
      }
    });
    
    if (deletedCount > 0) {
      this.info(`Cleaned up ${deletedCount} old log files older than ${daysToKeep} days`);
    }
  }

  /**
   * Flush all log transports
   * @returns {Promise} Promise that resolves when all transports are flushed
   */
  async flush() {
    return new Promise((resolve) => {
      this.logger.end(() => {
        resolve();
      });
    });
  }
}

module.exports = Logger;
