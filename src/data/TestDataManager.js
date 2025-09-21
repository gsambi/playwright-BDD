const fs = require('fs');
const path = require('path');
const yaml = require('yaml');
const _ = require('lodash');

/**
 * Test Data Manager for Playwright Framework
 * Handles test data loading from YAML files and Excel sheets
 * Supports data templates and dynamic data generation
 * Optimized for fast reading and parallel execution
 */
class TestDataManager {
  constructor() {
    this.testData = {};
    this.environmentData = {};
    this.loadTestData();
  }

  /**
   * Get singleton instance
   * @returns {TestDataManager} TestDataManager instance
   */
  static getInstance() {
    if (!TestDataManager.instance) {
      TestDataManager.instance = new TestDataManager();
    }
    return TestDataManager.instance;
  }

  /**
   * Load test data from YAML file
   */
  loadTestData() {
    try {
      const dataPath = path.join(__dirname, 'testdata.yml');
      const dataContent = fs.readFileSync(dataPath, 'utf8');
      this.testData = yaml.parse(dataContent);
      
      // Extract environment-specific data
      if (this.testData.environments) {
        this.environmentData = this.testData.environments;
      }
      
      console.log('Test data loaded successfully from testdata.yml');
    } catch (error) {
      console.error('Failed to load test data:', error.message);
      this.testData = this.getDefaultTestData();
    }
  }

  /**
   * Get default test data structure
   * @returns {Object} Default test data
   */
  getDefaultTestData() {
    return {
      users: {
        valid_user: {
          username: 'test@example.com',
          password: 'Test@123'
        }
      },
      environments: {
        test: {
          base_url: 'https://example.com'
        }
      }
    };
  }

  /**
   * Get test data by key path (supports nested keys with dot notation)
   * @param {string} keyPath - Key path (e.g., "users.valid_user.username")
   * @returns {*} Test data value
   */
  getTestData(keyPath) {
    const value = _.get(this.testData, keyPath);
    if (value === undefined) {
      console.warn(`Test data not found for key path: ${keyPath}`);
      return null;
    }
    return value;
  }

  /**
   * Get test data as string
   * @param {string} keyPath - Key path
   * @returns {string} String value
   */
  getTestDataAsString(keyPath) {
    const data = this.getTestData(keyPath);
    return data !== null ? String(data) : null;
  }

  /**
   * Get test data as number
   * @param {string} keyPath - Key path
   * @returns {number} Number value
   */
  getTestDataAsNumber(keyPath) {
    const data = this.getTestData(keyPath);
    if (data === null) return null;
    
    const number = Number(data);
    if (isNaN(number)) {
      console.warn(`Cannot convert to number: ${data} for key: ${keyPath}`);
      return null;
    }
    return number;
  }

  /**
   * Get test data as boolean
   * @param {string} keyPath - Key path
   * @returns {boolean} Boolean value
   */
  getTestDataAsBoolean(keyPath) {
    const data = this.getTestData(keyPath);
    if (data === null) return null;
    
    if (typeof data === 'boolean') {
      return data;
    }
    return String(data).toLowerCase() === 'true';
  }

  /**
   * Get test data as array
   * @param {string} keyPath - Key path
   * @returns {Array} Array value
   */
  getTestDataAsArray(keyPath) {
    const data = this.getTestData(keyPath);
    if (Array.isArray(data)) {
      return data;
    }
    console.warn(`Data is not an array for key: ${keyPath}`);
    return [];
  }

  /**
   * Get test data as object
   * @param {string} keyPath - Key path
   * @returns {Object} Object value
   */
  getTestDataAsObject(keyPath) {
    const data = this.getTestData(keyPath);
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      return data;
    }
    console.warn(`Data is not an object for key: ${keyPath}`);
    return {};
  }

  /**
   * Get user data
   * @param {string} userType - User type (valid_user, admin_user, etc.)
   * @returns {Object} User data object
   */
  getUserData(userType) {
    return this.getTestDataAsObject(`users.${userType}`);
  }

  /**
   * Get all users data
   * @returns {Object} All users data
   */
  getAllUsersData() {
    return this.getTestDataAsObject('users');
  }

  /**
   * Get product data
   * @param {string} productType - Product type
   * @returns {Object} Product data object
   */
  getProductData(productType) {
    return this.getTestDataAsObject(`products.${productType}`);
  }

  /**
   * Get all products data
   * @returns {Object} All products data
   */
  getAllProductsData() {
    return this.getTestDataAsObject('products');
  }

  /**
   * Get order data
   * @param {string} orderType - Order type
   * @returns {Object} Order data object
   */
  getOrderData(orderType) {
    return this.getTestDataAsObject(`orders.${orderType}`);
  }

  /**
   * Get form data
   * @param {string} formType - Form type (contact_form, feedback_form, etc.)
   * @returns {Object} Form data object
   */
  getFormData(formType) {
    return this.getTestDataAsObject(`forms.${formType}`);
  }

  /**
   * Get search data
   * @param {string} searchType - Search type (valid_searches, invalid_searches, etc.)
   * @returns {Array} Array of search terms
   */
  getSearchData(searchType) {
    return this.getTestDataAsArray(`search.${searchType}`);
  }

  /**
   * Get API data
   * @param {string} dataType - API data type (endpoints, headers, auth, etc.)
   * @returns {Object} API data object
   */
  getApiData(dataType) {
    return this.getTestDataAsObject(`api.${dataType}`);
  }

  /**
   * Get mobile device data
   * @param {string} deviceType - Device type (android_phone, iphone, etc.)
   * @returns {Object} Device data object
   */
  getMobileDeviceData(deviceType) {
    return this.getTestDataAsObject(`mobile.devices.${deviceType}`);
  }

  /**
   * Get browser data
   * @param {string} category - Browser category (desktop, mobile)
   * @returns {Array} Array of browser configurations
   */
  getBrowserData(category) {
    return this.getTestDataAsArray(`browsers.${category}`);
  }

  /**
   * Get environment-specific data
   * @param {string} environment - Environment name (development, staging, production)
   * @returns {Object} Environment data object
   */
  getEnvironmentData(environment) {
    return this.getTestDataAsObject(`environments.${environment}`);
  }

  /**
   * Get environment-specific URL
   * @param {string} environment - Environment name
   * @param {string} urlType - URL type (base_url, api_url)
   * @returns {string} URL string
   */
  getEnvironmentUrl(environment, urlType) {
    return this.getTestDataAsString(`environments.${environment}.${urlType}`);
  }

  /**
   * Get file upload data
   * @param {string} fileType - File type (valid_files, invalid_files)
   * @returns {Object} File data object
   */
  getFileUploadData(fileType) {
    return this.getTestDataAsObject(`file_uploads.${fileType}`);
  }

  /**
   * Get security test data
   * @param {string} attackType - Attack type (sql_injection, xss_payloads, etc.)
   * @returns {Array} Array of security test payloads
   */
  getSecurityTestData(attackType) {
    return this.getTestDataAsArray(`security.${attackType}`);
  }

  /**
   * Generate random user data based on template
   * @returns {Object} Generated user data
   */
  generateRandomUserData() {
    const template = this.getTestDataAsObject('data_templates.random_user');
    const userData = {};
    
    if (template.username_pattern) {
      userData.username = this.generateFromPattern(template.username_pattern);
    }
    if (template.password_pattern) {
      userData.password = this.generateFromPattern(template.password_pattern);
    }
    if (template.name_pattern) {
      userData.name = this.generateFromPattern(template.name_pattern);
    }
    
    // Use username as email if not specified
    userData.email = userData.username;
    
    return userData;
  }

  /**
   * Generate random product data based on template
   * @returns {Object} Generated product data
   */
  generateRandomProductData() {
    const template = this.getTestDataAsObject('data_templates.random_product');
    const productData = {};
    
    if (template.name_pattern) {
      productData.name = this.generateFromPattern(template.name_pattern);
    }
    if (template.sku_pattern) {
      productData.sku = this.generateFromPattern(template.sku_pattern);
    }
    
    // Generate random price within range
    if (template.price_range && Array.isArray(template.price_range) && template.price_range.length === 2) {
      const [minPrice, maxPrice] = template.price_range;
      const price = minPrice + (maxPrice - minPrice) * Math.random();
      productData.price = Math.round(price * 100) / 100; // Round to 2 decimal places
    }
    
    return productData;
  }

  /**
   * Generate random order data based on template
   * @returns {Object} Generated order data
   */
  generateRandomOrderData() {
    const template = this.getTestDataAsObject('data_templates.random_order');
    const orderData = {};
    
    if (template.order_id_pattern) {
      orderData.orderId = this.generateFromPattern(template.order_id_pattern);
    }
    
    // Generate random quantity within range
    if (template.quantity_range && Array.isArray(template.quantity_range) && template.quantity_range.length === 2) {
      const [minQty, maxQty] = template.quantity_range;
      orderData.quantity = Math.floor(Math.random() * (maxQty - minQty + 1)) + minQty;
    }
    
    return orderData;
  }

  /**
   * Generate data from pattern
   * @param {string} pattern - Pattern string with placeholders
   * @returns {string} Generated string
   */
  generateFromPattern(pattern) {
    let result = pattern;
    
    // Replace {random_number} with random number
    result = result.replace(/\{random_number\}/g, () => Math.floor(Math.random() * 10000));
    
    // Replace {random_string} with random string
    result = result.replace(/\{random_string\}/g, () => this.generateRandomString(8));
    
    // Replace {random_alphanumeric} with random alphanumeric string
    result = result.replace(/\{random_alphanumeric\}/g, () => this.generateRandomAlphanumeric(10));
    
    // Replace {timestamp} with current timestamp
    result = result.replace(/\{timestamp\}/g, () => Date.now());
    
    // Replace {uuid} with UUID-like string
    result = result.replace(/\{uuid\}/g, () => this.generateUUID());
    
    return result;
  }

  /**
   * Generate random string
   * @param {number} length - String length
   * @returns {string} Random string
   */
  generateRandomString(length) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * Generate random alphanumeric string
   * @param {number} length - String length
   * @returns {string} Random alphanumeric string
   */
  generateRandomAlphanumeric(length) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * Generate UUID-like string
   * @returns {string} UUID-like string
   */
  generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /**
   * Get random item from array
   * @param {string} keyPath - Key path to array
   * @returns {*} Random item from array
   */
  getRandomFromArray(keyPath) {
    const array = this.getTestDataAsArray(keyPath);
    if (array.length === 0) {
      return null;
    }
    return array[Math.floor(Math.random() * array.length)];
  }

  /**
   * Get random valid search term
   * @returns {string} Random valid search term
   */
  getRandomValidSearchTerm() {
    return this.getRandomFromArray('search.valid_searches') || 'default';
  }

  /**
   * Get random invalid search term
   * @returns {string} Random invalid search term
   */
  getRandomInvalidSearchTerm() {
    return this.getRandomFromArray('search.invalid_searches') || 'invalid';
  }

  /**
   * Get random browser configuration
   * @param {string} category - Browser category (desktop, mobile)
   * @returns {Object} Random browser configuration
   */
  getRandomBrowserConfig(category) {
    return this.getRandomFromArray(`browsers.${category}`) || {};
  }

  /**
   * Get random language configuration
   * @returns {Object} Random language configuration
   */
  getRandomLanguageConfig() {
    return this.getRandomFromArray('localization.languages') || {};
  }

  /**
   * Get config overrides for environment
   * @param {string} environment - Environment type (ci, local)
   * @returns {Object} Config overrides
   */
  getConfigOverrides(environment) {
    return this.getTestDataAsObject(`config_overrides.${environment}`);
  }

  /**
   * Get performance test data
   * @param {string} testType - Test type (load_test, stress_test)
   * @returns {Object} Performance test configuration
   */
  getPerformanceTestData(testType) {
    return this.getTestDataAsObject(`performance.${testType}`);
  }

  /**
   * Get performance thresholds
   * @returns {Object} Performance thresholds
   */
  getPerformanceThresholds() {
    return this.getTestDataAsObject('performance.thresholds');
  }

  /**
   * Set custom test data at runtime
   * @param {string} keyPath - Key path
   * @param {*} value - Value to set
   */
  setTestData(keyPath, value) {
    _.set(this.testData, keyPath, value);
    console.log(`Test data set for key path: ${keyPath}`);
  }

  /**
   * Check if test data exists
   * @param {string} keyPath - Key path
   * @returns {boolean} True if data exists
   */
  hasTestData(keyPath) {
    return _.has(this.testData, keyPath);
  }

  /**
   * Get all test data
   * @returns {Object} Complete test data object
   */
  getAllTestData() {
    return this.testData;
  }

  /**
   * Reload test data from file
   */
  reload() {
    this.loadTestData();
    console.log('Test data reloaded successfully');
  }

  /**
   * Merge additional test data
   * @param {Object} additionalData - Additional data to merge
   */
  mergeTestData(additionalData) {
    this.testData = _.merge(this.testData, additionalData);
    console.log('Additional test data merged successfully');
  }

  /**
   * Get data for parallel execution (thread-safe)
   * @param {string} keyPath - Key path
   * @param {string} workerId - Worker identifier
   * @returns {*} Deep cloned data for thread safety
   */
  getDataForWorker(keyPath, workerId) {
    const data = this.getTestData(keyPath);
    if (data && typeof data === 'object') {
      // Deep clone for thread safety
      return JSON.parse(JSON.stringify(data));
    }
    return data;
  }

  /**
   * Generate unique test data for worker
   * @param {string} baseKeyPath - Base key path for template
   * @param {string} workerId - Worker identifier
   * @returns {Object} Unique test data for worker
   */
  generateUniqueDataForWorker(baseKeyPath, workerId) {
    const baseData = this.getTestDataAsObject(baseKeyPath);
    const uniqueData = JSON.parse(JSON.stringify(baseData)); // Deep clone
    
    // Add worker-specific suffix to identifiers
    if (uniqueData.username) {
      uniqueData.username = `${uniqueData.username}_${workerId}`;
    }
    if (uniqueData.email) {
      uniqueData.email = uniqueData.email.replace('@', `_${workerId}@`);
    }
    if (uniqueData.name) {
      uniqueData.name = `${uniqueData.name}_${workerId}`;
    }
    
    return uniqueData;
  }
}

module.exports = TestDataManager;
