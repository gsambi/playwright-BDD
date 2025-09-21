package com.automation.config;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;
import java.util.Map;

/**
 * Configuration POJO classes for YAML mapping
 * These classes represent the structure of application.yml
 */
public class Config {
    
    @JsonProperty("application")
    private Application application = new Application();
    
    @JsonProperty("execution")
    private Execution execution = new Execution();
    
    @JsonProperty("browser")
    private Browser browser = new Browser();
    
    @JsonProperty("mobile")
    private Mobile mobile = new Mobile();
    
    @JsonProperty("grid")
    private Grid grid = new Grid();
    
    @JsonProperty("aut")
    private Aut aut = new Aut();
    
    @JsonProperty("database")
    private Database database = new Database();
    
    @JsonProperty("reporting")
    private Reporting reporting = new Reporting();
    
    @JsonProperty("logging")
    private Logging logging = new Logging();
    
    @JsonProperty("email")
    private Email email = new Email();
    
    @JsonProperty("retry")
    private Retry retry = new Retry();
    
    @JsonProperty("performance")
    private Performance performance = new Performance();
    
    // Getters and Setters
    public Application getApplication() { return application; }
    public void setApplication(Application application) { this.application = application; }
    
    public Execution getExecution() { return execution; }
    public void setExecution(Execution execution) { this.execution = execution; }
    
    public Browser getBrowser() { return browser; }
    public void setBrowser(Browser browser) { this.browser = browser; }
    
    public Mobile getMobile() { return mobile; }
    public void setMobile(Mobile mobile) { this.mobile = mobile; }
    
    public Grid getGrid() { return grid; }
    public void setGrid(Grid grid) { this.grid = grid; }
    
    public Aut getAut() { return aut; }
    public void setAut(Aut aut) { this.aut = aut; }
    
    public Database getDatabase() { return database; }
    public void setDatabase(Database database) { this.database = database; }
    
    public Reporting getReporting() { return reporting; }
    public void setReporting(Reporting reporting) { this.reporting = reporting; }
    
    public Logging getLogging() { return logging; }
    public void setLogging(Logging logging) { this.logging = logging; }
    
    public Email getEmail() { return email; }
    public void setEmail(Email email) { this.email = email; }
    
    public Retry getRetry() { return retry; }
    public void setRetry(Retry retry) { this.retry = retry; }
    
    public Performance getPerformance() { return performance; }
    public void setPerformance(Performance performance) { this.performance = performance; }
    
    // Inner Classes
    public static class Application {
        private String name = "Selenium TestNG BDD Framework";
        private String version = "1.0.0";
        private String environment = "test";
        
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getVersion() { return version; }
        public void setVersion(String version) { this.version = version; }
        public String getEnvironment() { return environment; }
        public void setEnvironment(String environment) { this.environment = environment; }
    }
    
    public static class Execution {
        private String mode = "scenario";
        private Parallel parallel = new Parallel();
        private Timeout timeout = new Timeout();
        
        public String getMode() { return mode; }
        public void setMode(String mode) { this.mode = mode; }
        public Parallel getParallel() { return parallel; }
        public void setParallel(Parallel parallel) { this.parallel = parallel; }
        public Timeout getTimeout() { return timeout; }
        public void setTimeout(Timeout timeout) { this.timeout = timeout; }
        
        public static class Parallel {
            private boolean enabled = true;
            @JsonProperty("thread_count")
            private int threadCount = 20;
            @JsonProperty("max_threads")
            private int maxThreads = 50;
            
            public boolean isEnabled() { return enabled; }
            public void setEnabled(boolean enabled) { this.enabled = enabled; }
            public int getThreadCount() { return threadCount; }
            public void setThreadCount(int threadCount) { this.threadCount = threadCount; }
            public int getMaxThreads() { return maxThreads; }
            public void setMaxThreads(int maxThreads) { this.maxThreads = maxThreads; }
        }
        
        public static class Timeout {
            @JsonProperty("implicit_wait")
            private int implicitWait = 10;
            @JsonProperty("explicit_wait")
            private int explicitWait = 30;
            @JsonProperty("page_load")
            private int pageLoad = 60;
            @JsonProperty("script_timeout")
            private int scriptTimeout = 30;
            
            public int getImplicitWait() { return implicitWait; }
            public void setImplicitWait(int implicitWait) { this.implicitWait = implicitWait; }
            public int getExplicitWait() { return explicitWait; }
            public void setExplicitWait(int explicitWait) { this.explicitWait = explicitWait; }
            public int getPageLoad() { return pageLoad; }
            public void setPageLoad(int pageLoad) { this.pageLoad = pageLoad; }
            public int getScriptTimeout() { return scriptTimeout; }
            public void setScriptTimeout(int scriptTimeout) { this.scriptTimeout = scriptTimeout; }
        }
    }
    
    public static class Browser {
        @JsonProperty("default")
        private String defaultBrowser = "chrome";
        private boolean headless = false;
        private boolean maximize = true;
        private boolean incognito = false;
        private Map<String, BrowserConfig> browsers;
        
        public String getDefault() { return defaultBrowser; }
        public void setDefault(String defaultBrowser) { this.defaultBrowser = defaultBrowser; }
        public boolean isHeadless() { return headless; }
        public void setHeadless(boolean headless) { this.headless = headless; }
        public boolean isMaximize() { return maximize; }
        public void setMaximize(boolean maximize) { this.maximize = maximize; }
        public boolean isIncognito() { return incognito; }
        public void setIncognito(boolean incognito) { this.incognito = incognito; }
        public Map<String, BrowserConfig> getBrowsers() { return browsers; }
        public void setBrowsers(Map<String, BrowserConfig> browsers) { this.browsers = browsers; }
        
        public static class BrowserConfig {
            @JsonProperty("driver_path")
            private String driverPath = "";
            private List<String> options;
            
            public String getDriverPath() { return driverPath; }
            public void setDriverPath(String driverPath) { this.driverPath = driverPath; }
            public List<String> getOptions() { return options; }
            public void setOptions(List<String> options) { this.options = options; }
        }
    }
    
    public static class Mobile {
        private String platform = "Android";
        @JsonProperty("device_name")
        private String deviceName = "emulator-5554";
        @JsonProperty("app_package")
        private String appPackage = "";
        @JsonProperty("app_activity")
        private String appActivity = "";
        @JsonProperty("appium_server")
        private String appiumServer = "http://localhost:4723";
        @JsonProperty("auto_grant_permissions")
        private boolean autoGrantPermissions = true;
        @JsonProperty("no_reset")
        private boolean noReset = false;
        @JsonProperty("full_reset")
        private boolean fullReset = false;
        private Map<String, Object> capabilities;
        
        public String getPlatform() { return platform; }
        public void setPlatform(String platform) { this.platform = platform; }
        public String getDeviceName() { return deviceName; }
        public void setDeviceName(String deviceName) { this.deviceName = deviceName; }
        public String getAppPackage() { return appPackage; }
        public void setAppPackage(String appPackage) { this.appPackage = appPackage; }
        public String getAppActivity() { return appActivity; }
        public void setAppActivity(String appActivity) { this.appActivity = appActivity; }
        public String getAppiumServer() { return appiumServer; }
        public void setAppiumServer(String appiumServer) { this.appiumServer = appiumServer; }
        public boolean isAutoGrantPermissions() { return autoGrantPermissions; }
        public void setAutoGrantPermissions(boolean autoGrantPermissions) { this.autoGrantPermissions = autoGrantPermissions; }
        public boolean isNoReset() { return noReset; }
        public void setNoReset(boolean noReset) { this.noReset = noReset; }
        public boolean isFullReset() { return fullReset; }
        public void setFullReset(boolean fullReset) { this.fullReset = fullReset; }
        public Map<String, Object> getCapabilities() { return capabilities; }
        public void setCapabilities(Map<String, Object> capabilities) { this.capabilities = capabilities; }
    }
    
    public static class Grid {
        private boolean enabled = false;
        @JsonProperty("hub_url")
        private String hubUrl = "http://localhost:4444/wd/hub";
        private int timeout = 300;
        
        public boolean isEnabled() { return enabled; }
        public void setEnabled(boolean enabled) { this.enabled = enabled; }
        public String getHubUrl() { return hubUrl; }
        public void setHubUrl(String hubUrl) { this.hubUrl = hubUrl; }
        public int getTimeout() { return timeout; }
        public void setTimeout(int timeout) { this.timeout = timeout; }
    }
    
    public static class Aut {
        @JsonProperty("base_url")
        private String baseUrl = "https://example.com";
        @JsonProperty("api_base_url")
        private String apiBaseUrl = "https://api.example.com";
        @JsonProperty("staging_url")
        private String stagingUrl = "https://staging.example.com";
        @JsonProperty("production_url")
        private String productionUrl = "https://prod.example.com";
        
        public String getBaseUrl() { return baseUrl; }
        public void setBaseUrl(String baseUrl) { this.baseUrl = baseUrl; }
        public String getApiBaseUrl() { return apiBaseUrl; }
        public void setApiBaseUrl(String apiBaseUrl) { this.apiBaseUrl = apiBaseUrl; }
        public String getStagingUrl() { return stagingUrl; }
        public void setStagingUrl(String stagingUrl) { this.stagingUrl = stagingUrl; }
        public String getProductionUrl() { return productionUrl; }
        public void setProductionUrl(String productionUrl) { this.productionUrl = productionUrl; }
    }
    
    public static class Database {
        private boolean enabled = false;
        private String url = "jdbc:mysql://localhost:3306/testdb";
        private String username = "testuser";
        private String password = "testpass";
        private String driver = "com.mysql.cj.jdbc.Driver";
        
        public boolean isEnabled() { return enabled; }
        public void setEnabled(boolean enabled) { this.enabled = enabled; }
        public String getUrl() { return url; }
        public void setUrl(String url) { this.url = url; }
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public String getDriver() { return driver; }
        public void setDriver(String driver) { this.driver = driver; }
    }
    
    public static class Reporting {
        @JsonProperty("extent_reports")
        private ExtentReports extentReports = new ExtentReports();
        private Allure allure = new Allure();
        private Screenshots screenshots = new Screenshots();
        
        public ExtentReports getExtentReports() { return extentReports; }
        public void setExtentReports(ExtentReports extentReports) { this.extentReports = extentReports; }
        public Allure getAllure() { return allure; }
        public void setAllure(Allure allure) { this.allure = allure; }
        public Screenshots getScreenshots() { return screenshots; }
        public void setScreenshots(Screenshots screenshots) { this.screenshots = screenshots; }
        
        public static class ExtentReports {
            private boolean enabled = true;
            @JsonProperty("output_path")
            private String outputPath = "target/extent-reports";
            @JsonProperty("report_name")
            private String reportName = "Automation Test Report";
            @JsonProperty("document_title")
            private String documentTitle = "Test Execution Report";
            
            public boolean isEnabled() { return enabled; }
            public void setEnabled(boolean enabled) { this.enabled = enabled; }
            public String getOutputPath() { return outputPath; }
            public void setOutputPath(String outputPath) { this.outputPath = outputPath; }
            public String getReportName() { return reportName; }
            public void setReportName(String reportName) { this.reportName = reportName; }
            public String getDocumentTitle() { return documentTitle; }
            public void setDocumentTitle(String documentTitle) { this.documentTitle = documentTitle; }
        }
        
        public static class Allure {
            private boolean enabled = false;
            @JsonProperty("output_path")
            private String outputPath = "target/allure-results";
            
            public boolean isEnabled() { return enabled; }
            public void setEnabled(boolean enabled) { this.enabled = enabled; }
            public String getOutputPath() { return outputPath; }
            public void setOutputPath(String outputPath) { this.outputPath = outputPath; }
        }
        
        public static class Screenshots {
            private boolean enabled = true;
            @JsonProperty("on_failure")
            private boolean onFailure = true;
            @JsonProperty("on_pass")
            private boolean onPass = false;
            private String path = "target/screenshots";
            
            public boolean isEnabled() { return enabled; }
            public void setEnabled(boolean enabled) { this.enabled = enabled; }
            public boolean isOnFailure() { return onFailure; }
            public void setOnFailure(boolean onFailure) { this.onFailure = onFailure; }
            public boolean isOnPass() { return onPass; }
            public void setOnPass(boolean onPass) { this.onPass = onPass; }
            public String getPath() { return path; }
            public void setPath(String path) { this.path = path; }
        }
    }
    
    public static class Logging {
        private String level = "INFO";
        @JsonProperty("file_output")
        private boolean fileOutput = true;
        @JsonProperty("console_output")
        private boolean consoleOutput = true;
        @JsonProperty("log_file_path")
        private String logFilePath = "target/logs/automation.log";
        
        public String getLevel() { return level; }
        public void setLevel(String level) { this.level = level; }
        public boolean isFileOutput() { return fileOutput; }
        public void setFileOutput(boolean fileOutput) { this.fileOutput = fileOutput; }
        public boolean isConsoleOutput() { return consoleOutput; }
        public void setConsoleOutput(boolean consoleOutput) { this.consoleOutput = consoleOutput; }
        public String getLogFilePath() { return logFilePath; }
        public void setLogFilePath(String logFilePath) { this.logFilePath = logFilePath; }
    }
    
    public static class Email {
        private boolean enabled = false;
        @JsonProperty("smtp_host")
        private String smtpHost = "smtp.gmail.com";
        @JsonProperty("smtp_port")
        private int smtpPort = 587;
        private String username = "your-email@gmail.com";
        private String password = "your-app-password";
        private List<String> recipients;
        
        public boolean isEnabled() { return enabled; }
        public void setEnabled(boolean enabled) { this.enabled = enabled; }
        public String getSmtpHost() { return smtpHost; }
        public void setSmtpHost(String smtpHost) { this.smtpHost = smtpHost; }
        public int getSmtpPort() { return smtpPort; }
        public void setSmtpPort(int smtpPort) { this.smtpPort = smtpPort; }
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public List<String> getRecipients() { return recipients; }
        public void setRecipients(List<String> recipients) { this.recipients = recipients; }
    }
    
    public static class Retry {
        private boolean enabled = true;
        @JsonProperty("max_attempts")
        private int maxAttempts = 2;
        @JsonProperty("delay_between_attempts")
        private long delayBetweenAttempts = 1000;
        
        public boolean isEnabled() { return enabled; }
        public void setEnabled(boolean enabled) { this.enabled = enabled; }
        public int getMaxAttempts() { return maxAttempts; }
        public void setMaxAttempts(int maxAttempts) { this.maxAttempts = maxAttempts; }
        public long getDelayBetweenAttempts() { return delayBetweenAttempts; }
        public void setDelayBetweenAttempts(long delayBetweenAttempts) { this.delayBetweenAttempts = delayBetweenAttempts; }
    }
    
    public static class Performance {
        @JsonProperty("page_load_strategy")
        private String pageLoadStrategy = "normal";
        private Map<String, Integer> timeouts;
        
        public String getPageLoadStrategy() { return pageLoadStrategy; }
        public void setPageLoadStrategy(String pageLoadStrategy) { this.pageLoadStrategy = pageLoadStrategy; }
        public Map<String, Integer> getTimeouts() { return timeouts; }
        public void setTimeouts(Map<String, Integer> timeouts) { this.timeouts = timeouts; }
    }
}
