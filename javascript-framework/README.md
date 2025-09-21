# Selenium Cucumber JavaScript Framework

A comprehensive, production-ready Selenium WebDriver framework built with Cucumber.js, designed for parallel execution and cross-browser testing. This framework supports both web and mobile testing with advanced features like dependency injection, data management, and robust reporting.

## 🚀 Features

- **Parallel Execution**: Scenario-level and Feature-level parallel execution with configurable worker threads
- **Cross-Browser Support**: Chrome, Firefox, Edge, and Safari with headless options
- **Mobile Testing**: Android and iOS support via Appium with remote ADB connections
- **Page Object Model**: Clean, maintainable page object implementation
- **Data Management**: YAML and Excel-based test data with dynamic generation
- **Advanced Reporting**: Cucumber HTML reports, Allure integration, and screenshot capture
- **Configuration Management**: Environment-based configuration with override support
- **Logging**: Structured logging with Winston
- **CI/CD Ready**: Jenkins pipeline included with extensive configuration options

## 📋 Prerequisites

- Node.js 18+ and npm 8+
- Java 11+ (for Selenium Grid and Allure)
- Browser drivers (handled automatically via WebDriverManager)
- Appium server (for mobile testing)

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd javascript-framework
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install browser drivers (optional)**
   ```bash
   npm run install:drivers
   ```

## ⚙️ Configuration

The framework uses YAML-based configuration located in `src/config/config.yml`. Key configuration options:

### Browser Configuration
```yaml
browser:
  default: "chrome"
  headless: false
  maximize: true
  browsers:
    chrome:
      options:
        - "--disable-notifications"
        - "--disable-popup-blocking"
```

### Parallel Execution
```yaml
execution:
  mode: "scenario"  # or "feature"
  parallel:
    enabled: true
    worker_count: 10
```

### Mobile Configuration
```yaml
mobile:
  platform: "Android"
  device_name: "emulator-5554"
  appium_server: "http://localhost:4723"
```

## 🏃‍♂️ Running Tests

### Basic Test Execution
```bash
# Run all tests
npm test

# Run with parallel execution
npm run test:parallel

# Run specific test suite
npm run test:smoke
npm run test:regression
npm run test:mobile
```

### Cross-Browser Testing
```bash
# Run on specific browser
npm run test:chrome
npm run test:firefox
npm run test:edge

# Run cross-browser tests
npm run test:cross-browser
```

### Parallel Execution Modes
```bash
# Scenario-level parallel execution (20 workers)
npm run test:scenario-parallel

# Feature-level parallel execution (5 workers)
npm run test:feature-parallel
```

### Environment Variables
```bash
# Override configuration via environment variables
BROWSER=firefox HEADLESS=true npm test
EXECUTION_MODE=feature PARALLEL_WORKERS=15 npm test
BASE_URL=https://staging.example.com npm test
```

## 📁 Project Structure

```
javascript-framework/
├── features/                 # Cucumber feature files
│   ├── login.feature
│   └── search.feature
├── src/
│   ├── config/              # Configuration management
│   │   ├── config.yml
│   │   └── ConfigManager.js
│   ├── driver/              # WebDriver management
│   │   ├── DriverManager.js
│   │   └── MobileDriverManager.js
│   ├── pages/               # Page Object Models
│   │   ├── BasePage.js
│   │   ├── LoginPage.js
│   │   └── DashboardPage.js
│   ├── steps/               # Step definitions
│   │   └── loginSteps.js
│   ├── hooks/               # Cucumber hooks
│   │   └── hooks.js
│   ├── data/                # Test data management
│   │   ├── TestDataManager.js
│   │   └── testdata.yml
│   └── utils/               # Utility classes
│       ├── Logger.js
│       ├── ScreenshotUtils.js
│       └── WaitUtils.js
├── reports/                 # Test reports
├── screenshots/             # Screenshot storage
├── logs/                    # Log files
└── package.json
```

## 📊 Test Data Management

### YAML Data Files
```yaml
# src/data/testdata.yml
users:
  valid_user:
    username: "test@example.com"
    password: "Test@123"
  admin_user:
    username: "admin@example.com"
    password: "Admin@123"
```

### Using Test Data in Steps
```javascript
const testDataManager = TestDataManager.getInstance();
const userData = testDataManager.getUserData('valid_user');
await loginPage.enterUsername(userData.username);
```

## 📄 Page Object Model

### Base Page Example
```javascript
class BasePage {
  constructor(workerId = 'default', isMobile = false) {
    this.workerId = workerId;
    this.isMobile = isMobile;
    this.driverManager = DriverManager.getInstance();
    this.config = ConfigManager.getInstance();
  }

  async navigateToUrl(url) {
    await this.driverManager.navigateToUrl(url, this.workerId);
  }
}
```

### Page Implementation
```javascript
class LoginPage extends BasePage {
  constructor(workerId, isMobile = false) {
    super(workerId, isMobile);
  }

  async enterUsername(username) {
    const usernameField = await this.findElement(By.id('username'));
    await usernameField.sendKeys(username);
  }
}
```

## 🔄 Parallel Execution

### Scenario-Level Parallel Execution
- Each scenario runs in its own worker thread
- Maximum parallelism with isolated test execution
- Suitable for independent test scenarios

```bash
# Configure in package.json or via CLI
cucumber-js --parallel 20
```

### Feature-Level Parallel Execution
- Each feature file runs in its own browser instance
- One browser handles all scenarios within a feature
- Better for feature cohesion and shared state

```bash
# Set execution mode
EXECUTION_MODE=feature cucumber-js --parallel 5
```

## 📱 Mobile Testing

### Android Testing
```javascript
// Feature file
@mobile @android
Scenario: Mobile login on Android device
  Given I am using Android mobile device
  When I enter valid mobile credentials
  Then I should be logged in successfully on mobile
```

### iOS Testing
```javascript
// Feature file  
@mobile @ios
Scenario: Mobile login on iOS device
  Given I am using iOS mobile device
  When I enter valid mobile credentials
  Then I should be logged in successfully on mobile
```

### Mobile Configuration
```yaml
mobile:
  capabilities:
    android:
      platformName: "Android"
      deviceName: "emulator-5554"
      automationName: "UiAutomator2"
    ios:
      platformName: "iOS"
      deviceName: "iPhone 14"
      automationName: "XCUITest"
```

## 📊 Reporting

### Generated Reports
- **Cucumber HTML Report**: `reports/cucumber-report.html`
- **Cucumber JSON Report**: `reports/cucumber-report.json`
- **Screenshots**: `screenshots/` (on failure/pass)
- **Logs**: `logs/automation.log`

### Report Configuration
```yaml
reporting:
  cucumber_reports:
    enabled: true
    html_report: true
    json_report: true
  screenshots:
    enabled: true
    on_failure: true
    on_pass: false
```

## 🔧 Advanced Configuration

### Cross-Browser Matrix
```javascript
// Configure browser matrix for parallel cross-browser testing
const browsers = ['chrome', 'firefox', 'edge'];
browsers.forEach(browser => {
  // Execute tests for each browser in parallel
});
```

### Custom Capabilities
```yaml
browser:
  browsers:
    chrome:
      options:
        - "--disable-web-security"
        - "--allow-running-insecure-content"
        - "--disable-features=VizDisplayCompositor"
```

### Grid Configuration
```yaml
grid:
  enabled: true
  hub_url: "http://selenium-hub:4444/wd/hub"
```

## 🚀 CI/CD Integration

### Jenkins Pipeline
The framework includes a comprehensive Jenkins pipeline with:
- Parameterized builds
- Parallel execution support
- Cross-browser testing
- Mobile testing integration
- Automated reporting
- Email notifications

### Running in CI/CD
```bash
# Example CI command
HEADLESS=true PARALLEL_WORKERS=20 npm run test:regression
```

## 🐛 Debugging

### Local Debugging
```bash
# Run with verbose logging
DEBUG=true npm test

# Run single test with screenshots
npm test -- --grep "login functionality"
```

### Screenshot on Failure
```yaml
reporting:
  screenshots:
    enabled: true
    on_failure: true
```

## 📈 Performance Optimization

### Parallel Execution Tuning
- **Scenario-level**: Use 15-25 workers for maximum throughput
- **Feature-level**: Use 5-10 workers to balance performance and resource usage
- **Mobile**: Limit to 3-5 workers due to device constraints

### Browser Optimization
```yaml
browser:
  browsers:
    chrome:
      options:
        - "--disable-background-timer-throttling"
        - "--disable-backgrounding-occluded-windows"
        - "--disable-renderer-backgrounding"
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Follow the existing code style
4. Add tests for new features
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For issues and questions:
- Check existing GitHub issues
- Create new issue with detailed description
- Include logs and configuration details

## 🔄 Migration from Java Framework

This JavaScript framework provides equivalent functionality to the Java TestNG BDD framework:

- **TestNG → Cucumber.js**: BDD test runner with parallel support
- **PicoContainer → Native DI**: Built-in dependency management
- **Page Objects**: Same pattern, JavaScript implementation  
- **Data Management**: YAML/Excel support maintained
- **Parallel Execution**: Enhanced worker-based parallelism
- **Mobile Testing**: Appium integration preserved
- **Reporting**: Multiple report formats supported

The migration maintains all core features while leveraging JavaScript's async/await for cleaner test code.
