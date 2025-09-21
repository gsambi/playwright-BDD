package com.automation.data;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.dataformat.yaml.YAMLFactory;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.io.InputStream;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;

/**
 * Thread-safe Test Data Manager
 * Handles test data loading from YAML files and Excel sheets
 * Supports data templates and dynamic data generation
 * Optimized for fast reading and parallel execution
 */
public class TestDataManager {
    private static final Logger logger = LoggerFactory.getLogger(TestDataManager.class);
    private static volatile TestDataManager instance;
    private static final Object lock = new Object();
    
    private final Map<String, Object> testData = new ConcurrentHashMap<>();
    private final Map<String, Object> environmentData = new ConcurrentHashMap<>();
    private final Random random = ThreadLocalRandom.current();
    
    private TestDataManager() {
        loadTestData();
    }
    
    /**
     * Thread-safe singleton instance getter
     * @return TestDataManager instance
     */
    public static TestDataManager getInstance() {
        if (instance == null) {
            synchronized (lock) {
                if (instance == null) {
                    instance = new TestDataManager();
                }
            }
        }
        return instance;
    }
    
    /**
     * Load test data from YAML file
     */
    @SuppressWarnings("unchecked")
    private void loadTestData() {
        try {
            ObjectMapper mapper = new ObjectMapper(new YAMLFactory());
            InputStream dataStream = getClass().getClassLoader()
                    .getResourceAsStream("testdata/test_data.yml");
            
            if (dataStream != null) {
                Map<String, Object> data = mapper.readValue(dataStream, Map.class);
                testData.putAll(data);
                logger.info("Test data loaded successfully from test_data.yml");
                
                // Extract environment-specific data
                if (data.containsKey("environments")) {
                    environmentData.putAll((Map<String, Object>) data.get("environments"));
                }
            } else {
                logger.warn("test_data.yml not found");
            }
        } catch (IOException e) {
            logger.error("Failed to load test data: {}", e.getMessage());
        }
    }
    
    /**
     * Get test data by key path (supports nested keys with dot notation)
     * @param keyPath Key path (e.g., "users.valid_user.username")
     * @return Test data value
     */
    @SuppressWarnings("unchecked")
    public Object getTestData(String keyPath) {
        String[] keys = keyPath.split("\\.");
        Object current = testData;
        
        for (String key : keys) {
            if (current instanceof Map) {
                current = ((Map<String, Object>) current).get(key);
                if (current == null) {
                    logger.warn("Test data not found for key path: {}", keyPath);
                    return null;
                }
            } else {
                logger.warn("Invalid key path: {}", keyPath);
                return null;
            }
        }
        
        return current;
    }
    
    /**
     * Get test data as string
     * @param keyPath Key path
     * @return String value
     */
    public String getTestDataAsString(String keyPath) {
        Object data = getTestData(keyPath);
        return data != null ? data.toString() : null;
    }
    
    /**
     * Get test data as integer
     * @param keyPath Key path
     * @return Integer value
     */
    public Integer getTestDataAsInt(String keyPath) {
        Object data = getTestData(keyPath);
        if (data instanceof Number) {
            return ((Number) data).intValue();
        }
        try {
            return Integer.parseInt(data.toString());
        } catch (NumberFormatException e) {
            logger.warn("Cannot convert to integer: {} for key: {}", data, keyPath);
            return null;
        }
    }
    
    /**
     * Get test data as double
     * @param keyPath Key path
     * @return Double value
     */
    public Double getTestDataAsDouble(String keyPath) {
        Object data = getTestData(keyPath);
        if (data instanceof Number) {
            return ((Number) data).doubleValue();
        }
        try {
            return Double.parseDouble(data.toString());
        } catch (NumberFormatException e) {
            logger.warn("Cannot convert to double: {} for key: {}", data, keyPath);
            return null;
        }
    }
    
    /**
     * Get test data as boolean
     * @param keyPath Key path
     * @return Boolean value
     */
    public Boolean getTestDataAsBoolean(String keyPath) {
        Object data = getTestData(keyPath);
        if (data instanceof Boolean) {
            return (Boolean) data;
        }
        return Boolean.parseBoolean(data.toString());
    }
    
    /**
     * Get test data as list
     * @param keyPath Key path
     * @return List of values
     */
    @SuppressWarnings("unchecked")
    public List<Object> getTestDataAsList(String keyPath) {
        Object data = getTestData(keyPath);
        if (data instanceof List) {
            return (List<Object>) data;
        }
        logger.warn("Data is not a list for key: {}", keyPath);
        return Collections.emptyList();
    }
    
    /**
     * Get test data as map
     * @param keyPath Key path
     * @return Map of values
     */
    @SuppressWarnings("unchecked")
    public Map<String, Object> getTestDataAsMap(String keyPath) {
        Object data = getTestData(keyPath);
        if (data instanceof Map) {
            return (Map<String, Object>) data;
        }
        logger.warn("Data is not a map for key: {}", keyPath);
        return Collections.emptyMap();
    }
    
    /**
     * Get user data
     * @param userType User type (valid_user, admin_user, etc.)
     * @return User data map
     */
    public Map<String, Object> getUserData(String userType) {
        return getTestDataAsMap("users." + userType);
    }
    
    /**
     * Get product data
     * @param productType Product type
     * @return Product data map
     */
    public Map<String, Object> getProductData(String productType) {
        return getTestDataAsMap("products." + productType);
    }
    
    /**
     * Get order data
     * @param orderType Order type
     * @return Order data map
     */
    public Map<String, Object> getOrderData(String orderType) {
        return getTestDataAsMap("orders." + orderType);
    }
    
    /**
     * Get environment-specific data
     * @param environment Environment name (development, staging, production)
     * @return Environment data map
     */
    public Map<String, Object> getEnvironmentData(String environment) {
        return getTestDataAsMap("environments." + environment);
    }
    
    /**
     * Get environment-specific URL
     * @param environment Environment name
     * @param urlType URL type (base_url, api_url)
     * @return URL string
     */
    public String getEnvironmentUrl(String environment, String urlType) {
        return getTestDataAsString("environments." + environment + "." + urlType);
    }
    
    /**
     * Generate random user data based on template
     * @return Generated user data
     */
    public Map<String, Object> generateRandomUserData() {
        Map<String, Object> userData = new HashMap<>();
        Map<String, Object> template = getTestDataAsMap("data_templates.random_user");
        
        if (!template.isEmpty()) {
            userData.put("username", generateFromPattern(template.get("username_pattern").toString()));
            userData.put("password", generateFromPattern(template.get("password_pattern").toString()));
            userData.put("name", generateFromPattern(template.get("name_pattern").toString()));
            userData.put("email", userData.get("username")); // Use username as email
        }
        
        return userData;
    }
    
    /**
     * Generate random product data based on template
     * @return Generated product data
     */
    public Map<String, Object> generateRandomProductData() {
        Map<String, Object> productData = new HashMap<>();
        Map<String, Object> template = getTestDataAsMap("data_templates.random_product");
        
        if (!template.isEmpty()) {
            productData.put("name", generateFromPattern(template.get("name_pattern").toString()));
            productData.put("sku", generateFromPattern(template.get("sku_pattern").toString()));
            
            // Generate random price within range
            @SuppressWarnings("unchecked")
            List<Double> priceRange = (List<Double>) template.get("price_range");
            if (priceRange != null && priceRange.size() == 2) {
                double minPrice = priceRange.get(0);
                double maxPrice = priceRange.get(1);
                double price = minPrice + (maxPrice - minPrice) * random.nextDouble();
                productData.put("price", Math.round(price * 100.0) / 100.0); // Round to 2 decimal places
            }
        }
        
        return productData;
    }
    
    /**
     * Generate data from pattern
     * @param pattern Pattern string with placeholders
     * @return Generated string
     */
    private String generateFromPattern(String pattern) {
        String result = pattern;
        
        // Replace {random_number} with random number
        result = result.replaceAll("\\{random_number\\}", String.valueOf(random.nextInt(10000)));
        
        // Replace {random_string} with random string
        result = result.replaceAll("\\{random_string\\}", generateRandomString(8));
        
        // Replace {random_alphanumeric} with random alphanumeric string
        result = result.replaceAll("\\{random_alphanumeric\\}", generateRandomAlphanumeric(10));
        
        // Replace {timestamp} with current timestamp
        result = result.replaceAll("\\{timestamp\\}", String.valueOf(System.currentTimeMillis()));
        
        return result;
    }
    
    /**
     * Generate random string
     * @param length String length
     * @return Random string
     */
    private String generateRandomString(int length) {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < length; i++) {
            sb.append(chars.charAt(random.nextInt(chars.length())));
        }
        return sb.toString();
    }
    
    /**
     * Generate random alphanumeric string
     * @param length String length
     * @return Random alphanumeric string
     */
    private String generateRandomAlphanumeric(int length) {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < length; i++) {
            sb.append(chars.charAt(random.nextInt(chars.length())));
        }
        return sb.toString();
    }
    
    /**
     * Get random item from list
     * @param keyPath Key path to list
     * @return Random item from list
     */
    public Object getRandomFromList(String keyPath) {
        List<Object> list = getTestDataAsList(keyPath);
        if (!list.isEmpty()) {
            return list.get(random.nextInt(list.size()));
        }
        return null;
    }
    
    /**
     * Get search data
     * @param searchType Search type (valid_searches, invalid_searches, etc.)
     * @return List of search terms
     */
    public List<Object> getSearchData(String searchType) {
        return getTestDataAsList("search." + searchType);
    }
    
    /**
     * Get random valid search term
     * @return Random valid search term
     */
    public String getRandomValidSearchTerm() {
        Object term = getRandomFromList("search.valid_searches");
        return term != null ? term.toString() : "default";
    }
    
    /**
     * Get random invalid search term
     * @return Random invalid search term
     */
    public String getRandomInvalidSearchTerm() {
        Object term = getRandomFromList("search.invalid_searches");
        return term != null ? term.toString() : "invalid";
    }
    
    /**
     * Get API data
     * @param dataType API data type (endpoints, headers, auth)
     * @return API data map
     */
    public Map<String, Object> getApiData(String dataType) {
        return getTestDataAsMap("api." + dataType);
    }
    
    /**
     * Get mobile device data
     * @param deviceType Device type (android_phone, iphone)
     * @return Device data map
     */
    public Map<String, Object> getMobileDeviceData(String deviceType) {
        return getTestDataAsMap("mobile.devices." + deviceType);
    }
    
    /**
     * Get form data
     * @param formType Form type (contact_form, feedback_form, etc.)
     * @return Form data map
     */
    public Map<String, Object> getFormData(String formType) {
        return getTestDataAsMap("forms." + formType);
    }
    
    /**
     * Get localization data
     * @return List of language data
     */
    public List<Object> getLocalizationData() {
        return getTestDataAsList("localization.languages");
    }
    
    /**
     * Reload test data (useful for dynamic data updates)
     */
    public void reloadTestData() {
        synchronized (lock) {
            testData.clear();
            environmentData.clear();
            loadTestData();
            logger.info("Test data reloaded successfully");
        }
    }
    
    /**
     * Add custom test data at runtime
     * @param keyPath Key path
     * @param value Value to set
     */
    @SuppressWarnings("unchecked")
    public void setTestData(String keyPath, Object value) {
        String[] keys = keyPath.split("\\.");
        Map<String, Object> current = testData;
        
        for (int i = 0; i < keys.length - 1; i++) {
            String key = keys[i];
            if (!current.containsKey(key)) {
                current.put(key, new ConcurrentHashMap<String, Object>());
            }
            current = (Map<String, Object>) current.get(key);
        }
        
        current.put(keys[keys.length - 1], value);
        logger.debug("Test data set for key path: {} with value: {}", keyPath, value);
    }
    
    /**
     * Check if test data exists
     * @param keyPath Key path
     * @return true if data exists
     */
    public boolean hasTestData(String keyPath) {
        return getTestData(keyPath) != null;
    }
}
