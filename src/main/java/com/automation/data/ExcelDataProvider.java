package com.automation.data;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.FileInputStream;
import java.io.IOException;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Excel Data Provider for reading test data from Excel files
 * Thread-safe and optimized for parallel execution
 * Supports multiple sheets and caching for fast access
 */
public class ExcelDataProvider {
    private static final Logger logger = LoggerFactory.getLogger(ExcelDataProvider.class);
    private static volatile ExcelDataProvider instance;
    private static final Object lock = new Object();
    
    private final Map<String, List<Map<String, Object>>> cachedData = new ConcurrentHashMap<>();
    
    private ExcelDataProvider() {
        // Private constructor for singleton
    }
    
    /**
     * Thread-safe singleton instance getter
     * @return ExcelDataProvider instance
     */
    public static ExcelDataProvider getInstance() {
        if (instance == null) {
            synchronized (lock) {
                if (instance == null) {
                    instance = new ExcelDataProvider();
                }
            }
        }
        return instance;
    }
    
    /**
     * Read data from Excel file
     * @param filePath Excel file path
     * @param sheetName Sheet name
     * @return List of data rows as maps
     */
    public List<Map<String, Object>> readExcelData(String filePath, String sheetName) {
        String cacheKey = filePath + "::" + sheetName;
        
        // Check cache first
        if (cachedData.containsKey(cacheKey)) {
            logger.debug("Returning cached data for: {}", cacheKey);
            return cachedData.get(cacheKey);
        }
        
        List<Map<String, Object>> data = new ArrayList<>();
        
        try (FileInputStream fis = new FileInputStream(filePath);
             Workbook workbook = new XSSFWorkbook(fis)) {
            
            Sheet sheet = workbook.getSheet(sheetName);
            if (sheet == null) {
                logger.warn("Sheet '{}' not found in file: {}", sheetName, filePath);
                return data;
            }
            
            // Get header row
            Row headerRow = sheet.getRow(0);
            if (headerRow == null) {
                logger.warn("No header row found in sheet: {}", sheetName);
                return data;
            }
            
            List<String> headers = new ArrayList<>();
            for (Cell cell : headerRow) {
                headers.add(getCellValueAsString(cell));
            }
            
            // Read data rows
            for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null) continue;
                
                Map<String, Object> rowData = new HashMap<>();
                for (int j = 0; j < headers.size(); j++) {
                    Cell cell = row.getCell(j);
                    String header = headers.get(j);
                    Object value = getCellValue(cell);
                    rowData.put(header, value);
                }
                data.add(rowData);
            }
            
            // Cache the data
            cachedData.put(cacheKey, data);
            logger.info("Read {} rows from Excel file: {} sheet: {}", data.size(), filePath, sheetName);
            
        } catch (IOException e) {
            logger.error("Error reading Excel file: {} sheet: {} - {}", filePath, sheetName, e.getMessage());
        }
        
        return data;
    }
    
    /**
     * Read data from Excel file (default sheet)
     * @param filePath Excel file path
     * @return List of data rows as maps
     */
    public List<Map<String, Object>> readExcelData(String filePath) {
        return readExcelData(filePath, 0);
    }
    
    /**
     * Read data from Excel file by sheet index
     * @param filePath Excel file path
     * @param sheetIndex Sheet index (0-based)
     * @return List of data rows as maps
     */
    public List<Map<String, Object>> readExcelData(String filePath, int sheetIndex) {
        String cacheKey = filePath + "::" + sheetIndex;
        
        // Check cache first
        if (cachedData.containsKey(cacheKey)) {
            logger.debug("Returning cached data for: {}", cacheKey);
            return cachedData.get(cacheKey);
        }
        
        List<Map<String, Object>> data = new ArrayList<>();
        
        try (FileInputStream fis = new FileInputStream(filePath);
             Workbook workbook = new XSSFWorkbook(fis)) {
            
            if (sheetIndex >= workbook.getNumberOfSheets()) {
                logger.warn("Sheet index {} not found in file: {}", sheetIndex, filePath);
                return data;
            }
            
            Sheet sheet = workbook.getSheetAt(sheetIndex);
            
            // Get header row
            Row headerRow = sheet.getRow(0);
            if (headerRow == null) {
                logger.warn("No header row found in sheet index: {}", sheetIndex);
                return data;
            }
            
            List<String> headers = new ArrayList<>();
            for (Cell cell : headerRow) {
                headers.add(getCellValueAsString(cell));
            }
            
            // Read data rows
            for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null) continue;
                
                Map<String, Object> rowData = new HashMap<>();
                for (int j = 0; j < headers.size(); j++) {
                    Cell cell = row.getCell(j);
                    String header = headers.get(j);
                    Object value = getCellValue(cell);
                    rowData.put(header, value);
                }
                data.add(rowData);
            }
            
            // Cache the data
            cachedData.put(cacheKey, data);
            logger.info("Read {} rows from Excel file: {} sheet index: {}", data.size(), filePath, sheetIndex);
            
        } catch (IOException e) {
            logger.error("Error reading Excel file: {} sheet index: {} - {}", filePath, sheetIndex, e.getMessage());
        }
        
        return data;
    }
    
    /**
     * Get specific row data from Excel
     * @param filePath Excel file path
     * @param sheetName Sheet name
     * @param rowIndex Row index (0-based, excluding header)
     * @return Row data as map
     */
    public Map<String, Object> getRowData(String filePath, String sheetName, int rowIndex) {
        List<Map<String, Object>> data = readExcelData(filePath, sheetName);
        if (rowIndex >= 0 && rowIndex < data.size()) {
            return data.get(rowIndex);
        }
        logger.warn("Row index {} not found in data", rowIndex);
        return Collections.emptyMap();
    }
    
    /**
     * Get specific cell value from Excel
     * @param filePath Excel file path
     * @param sheetName Sheet name
     * @param rowIndex Row index (0-based, excluding header)
     * @param columnName Column name
     * @return Cell value
     */
    public Object getCellValue(String filePath, String sheetName, int rowIndex, String columnName) {
        Map<String, Object> rowData = getRowData(filePath, sheetName, rowIndex);
        return rowData.get(columnName);
    }
    
    /**
     * Filter data by column value
     * @param filePath Excel file path
     * @param sheetName Sheet name
     * @param columnName Column name to filter by
     * @param value Value to filter for
     * @return Filtered data list
     */
    public List<Map<String, Object>> filterData(String filePath, String sheetName, String columnName, Object value) {
        List<Map<String, Object>> allData = readExcelData(filePath, sheetName);
        List<Map<String, Object>> filteredData = new ArrayList<>();
        
        for (Map<String, Object> row : allData) {
            Object cellValue = row.get(columnName);
            if (Objects.equals(cellValue, value)) {
                filteredData.add(row);
            }
        }
        
        logger.debug("Filtered {} rows by {}={} from {} total rows", 
                filteredData.size(), columnName, value, allData.size());
        return filteredData;
    }
    
    /**
     * Get all sheet names from Excel file
     * @param filePath Excel file path
     * @return List of sheet names
     */
    public List<String> getSheetNames(String filePath) {
        List<String> sheetNames = new ArrayList<>();
        
        try (FileInputStream fis = new FileInputStream(filePath);
             Workbook workbook = new XSSFWorkbook(fis)) {
            
            for (int i = 0; i < workbook.getNumberOfSheets(); i++) {
                sheetNames.add(workbook.getSheetName(i));
            }
            
        } catch (IOException e) {
            logger.error("Error reading sheet names from Excel file: {} - {}", filePath, e.getMessage());
        }
        
        return sheetNames;
    }
    
    /**
     * Get row count from Excel sheet
     * @param filePath Excel file path
     * @param sheetName Sheet name
     * @return Row count (excluding header)
     */
    public int getRowCount(String filePath, String sheetName) {
        List<Map<String, Object>> data = readExcelData(filePath, sheetName);
        return data.size();
    }
    
    /**
     * Get column names from Excel sheet
     * @param filePath Excel file path
     * @param sheetName Sheet name
     * @return List of column names
     */
    public List<String> getColumnNames(String filePath, String sheetName) {
        List<String> columnNames = new ArrayList<>();
        
        try (FileInputStream fis = new FileInputStream(filePath);
             Workbook workbook = new XSSFWorkbook(fis)) {
            
            Sheet sheet = workbook.getSheet(sheetName);
            if (sheet != null) {
                Row headerRow = sheet.getRow(0);
                if (headerRow != null) {
                    for (Cell cell : headerRow) {
                        columnNames.add(getCellValueAsString(cell));
                    }
                }
            }
            
        } catch (IOException e) {
            logger.error("Error reading column names from Excel file: {} sheet: {} - {}", 
                    filePath, sheetName, e.getMessage());
        }
        
        return columnNames;
    }
    
    /**
     * Get cell value based on cell type
     * @param cell Excel cell
     * @return Cell value as appropriate type
     */
    private Object getCellValue(Cell cell) {
        if (cell == null) {
            return "";
        }
        
        return switch (cell.getCellType()) {
            case STRING -> cell.getStringCellValue();
            case NUMERIC -> {
                if (DateUtil.isCellDateFormatted(cell)) {
                    yield cell.getDateCellValue();
                } else {
                    double numericValue = cell.getNumericCellValue();
                    // Return as integer if it's a whole number
                    if (numericValue == (long) numericValue) {
                        yield (long) numericValue;
                    } else {
                        yield numericValue;
                    }
                }
            }
            case BOOLEAN -> cell.getBooleanCellValue();
            case FORMULA -> {
                try {
                    yield cell.getNumericCellValue();
                } catch (IllegalStateException e) {
                    yield cell.getStringCellValue();
                }
            }
            case BLANK -> "";
            default -> cell.toString();
        };
    }
    
    /**
     * Get cell value as string
     * @param cell Excel cell
     * @return Cell value as string
     */
    private String getCellValueAsString(Cell cell) {
        Object value = getCellValue(cell);
        return value != null ? value.toString() : "";
    }
    
    /**
     * Convert data to TestNG data provider format
     * @param filePath Excel file path
     * @param sheetName Sheet name
     * @return Data in Object[][] format for TestNG
     */
    public Object[][] getDataAsTestNGDataProvider(String filePath, String sheetName) {
        List<Map<String, Object>> data = readExcelData(filePath, sheetName);
        Object[][] testNGData = new Object[data.size()][];
        
        for (int i = 0; i < data.size(); i++) {
            testNGData[i] = new Object[]{data.get(i)};
        }
        
        return testNGData;
    }
    
    /**
     * Convert specific columns to TestNG data provider format
     * @param filePath Excel file path
     * @param sheetName Sheet name
     * @param columnNames Column names to include
     * @return Data in Object[][] format for TestNG
     */
    public Object[][] getColumnsAsTestNGDataProvider(String filePath, String sheetName, String... columnNames) {
        List<Map<String, Object>> data = readExcelData(filePath, sheetName);
        Object[][] testNGData = new Object[data.size()][];
        
        for (int i = 0; i < data.size(); i++) {
            Map<String, Object> row = data.get(i);
            Object[] rowData = new Object[columnNames.length];
            for (int j = 0; j < columnNames.length; j++) {
                rowData[j] = row.get(columnNames[j]);
            }
            testNGData[i] = rowData;
        }
        
        return testNGData;
    }
    
    /**
     * Clear cached data for specific file
     * @param filePath Excel file path
     */
    public void clearCache(String filePath) {
        cachedData.entrySet().removeIf(entry -> entry.getKey().startsWith(filePath));
        logger.debug("Cleared cache for file: {}", filePath);
    }
    
    /**
     * Clear all cached data
     */
    public void clearAllCache() {
        cachedData.clear();
        logger.debug("Cleared all cached Excel data");
    }
    
    /**
     * Get cached data count
     * @return Number of cached data sets
     */
    public int getCachedDataCount() {
        return cachedData.size();
    }
}
