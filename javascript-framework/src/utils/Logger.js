const winston = require('winston');
const path = require('path');
const fs = require('fs-extra');
const ConfigManager = require('../config/ConfigManager');

/**
 * Singleton Logger utility using Winston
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
            winston.format.colorize(),
            winston.format.timestamp(),
            winston.format.printf(({ timestamp, level, message, ...meta }) => {
              return `${timestamp} [${level}]: ${message} ${Object.keys(meta).length ? JSON.stringify(meta) : ''}`;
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
            winston.format.timestamp(),
            winston.format.json()
          )
        })
      );
    }

    this.logger = winston.createLogger({
      level: loggingConfig.level,
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      ),
      transports,
      exitOnError: false
    });
  }

  /**
   * Log info message
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  info(message, meta = {}) {
    this.logger.info(message, meta);
  }

  /**
   * Log debug message
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  debug(message, meta = {}) {
    this.logger.debug(message, meta);
  }

  /**
   * Log warning message
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  warn(message, meta = {}) {
    this.logger.warn(message, meta);
  }

  /**
   * Log error message
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  error(message, meta = {}) {
    this.logger.error(message, meta);
  }

  /**
   * Log verbose message
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  verbose(message, meta = {}) {
    this.logger.verbose(message, meta);
  }

  /**
   * Log silly message
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  silly(message, meta = {}) {
    this.logger.silly(message, meta);
  }
}

module.exports = Logger;
