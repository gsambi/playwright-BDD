const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('chai');
const DriverManager = require('../driver/DriverManager');
const MobileDriverManager = require('../driver/MobileDriverManager');
const LoginPage = require('../pages/LoginPage');
const DashboardPage = require('../pages/DashboardPage');
const TestDataManager = require('../data/TestDataManager');

// Step Definitions for Login Feature
// Handles both web and mobile login scenarios

let loginPage;
let dashboardPage;
const driverManager = DriverManager.getInstance();
const mobileDriverManager = MobileDriverManager.getInstance();
const testDataManager = TestDataManager.getInstance();

Given('I am on the login page', async function () {
  const workerId = this.parameters?.workerId || 'default';
  loginPage = new LoginPage(workerId);
  await loginPage.navigateToLoginPage();
  
  const isDisplayed = await loginPage.isLoginPageDisplayed();
  expect(isDisplayed).to.be.true;
});

Given('I am using Android mobile device', async function () {
  const workerId = this.parameters?.workerId || 'default';
  // Mobile driver should already be initialized in hooks
  const hasMobileDriver = mobileDriverManager.hasMobileDriver(workerId);
  expect(hasMobileDriver).to.be.true;
  
  loginPage = new LoginPage(workerId, true); // Mobile version
});

Given('I am using iOS mobile device', async function () {
  const workerId = this.parameters?.workerId || 'default';
  // Mobile driver should already be initialized in hooks
  const hasMobileDriver = mobileDriverManager.hasMobileDriver(workerId);
  expect(hasMobileDriver).to.be.true;
  
  loginPage = new LoginPage(workerId, true); // Mobile version
});

When('I enter valid username and password', async function () {
  const userData = testDataManager.getUserData('valid_user');
  await loginPage.enterUsername(userData.username);
  await loginPage.enterPassword(userData.password);
});

When('I enter invalid username and password', async function () {
  const userData = testDataManager.getUserData('invalid_user');
  await loginPage.enterUsername(userData.username);
  await loginPage.enterPassword(userData.password);
});

When('I enter username {string} and password {string}', async function (username, password) {
  await loginPage.enterUsername(username);
  await loginPage.enterPassword(password);
});

When('I enter valid mobile credentials', async function () {
  const userData = testDataManager.getUserData('valid_user');
  await loginPage.enterUsername(userData.username);
  await loginPage.enterPassword(userData.password);
});

When('I click the login button', async function () {
  await loginPage.clickLoginButton();
});

When('I tap the login button', async function () {
  await loginPage.tapLoginButton(); // Mobile-specific action
});

When('I check the remember me checkbox', async function () {
  await loginPage.checkRememberMe();
});

When('I click on forgot password link', async function () {
  await loginPage.clickForgotPasswordLink();
});

When('I enter invalid credentials {int} times', async function (attempts) {
  const userData = testDataManager.getUserData('invalid_user');
  
  for (let i = 0; i < attempts; i++) {
    await loginPage.enterUsername(userData.username);
    await loginPage.enterPassword(userData.password);
    await loginPage.clickLoginButton();
    
    if (i < attempts - 1) {
      // Wait a bit between attempts
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
});

Then('I should be redirected to the dashboard', async function () {
  const workerId = this.parameters?.workerId || 'default';
  dashboardPage = new DashboardPage(workerId);
  
  const isDashboardDisplayed = await dashboardPage.isDashboardDisplayed();
  expect(isDashboardDisplayed).to.be.true;
});

Then('I should see welcome message', async function () {
  const isWelcomeMessageDisplayed = await dashboardPage.isWelcomeMessageDisplayed();
  expect(isWelcomeMessageDisplayed).to.be.true;
});

Then('I should see an error message', async function () {
  const isErrorMessageDisplayed = await loginPage.isErrorMessageDisplayed();
  expect(isErrorMessageDisplayed).to.be.true;
});

Then('I should remain on the login page', async function () {
  const isLoginPageDisplayed = await loginPage.isLoginPageDisplayed();
  expect(isLoginPageDisplayed).to.be.true;
});

Then('I should see error message {string}', async function (expectedMessage) {
  const actualMessage = await loginPage.getErrorMessage();
  expect(actualMessage).to.equal(expectedMessage);
});

Then('I should be logged in successfully', async function () {
  const isLoginSuccessful = await loginPage.isLoginSuccessful();
  expect(isLoginSuccessful).to.be.true;
});

Then('I should be logged in successfully on mobile', async function () {
  const isMobileLoginSuccessful = await loginPage.isMobileLoginSuccessful();
  expect(isMobileLoginSuccessful).to.be.true;
});

Then('my credentials should be remembered', async function () {
  // This would typically involve checking local storage or cookies
  const areCredentialsRemembered = await loginPage.areCredentialsRemembered();
  expect(areCredentialsRemembered).to.be.true;
});

Then('I should be redirected to password reset page', async function () {
  const isPasswordResetPageDisplayed = await loginPage.isPasswordResetPageDisplayed();
  expect(isPasswordResetPageDisplayed).to.be.true;
});

Then('I should see password reset form', async function () {
  const isPasswordResetFormDisplayed = await loginPage.isPasswordResetFormDisplayed();
  expect(isPasswordResetFormDisplayed).to.be.true;
});

Then('my account should be locked', async function () {
  const isAccountLocked = await loginPage.isAccountLocked();
  expect(isAccountLocked).to.be.true;
});

Then('I should see account locked message', async function () {
  const isAccountLockedMessageDisplayed = await loginPage.isAccountLockedMessageDisplayed();
  expect(isAccountLockedMessageDisplayed).to.be.true;
});

Then('login should work correctly in Chrome', async function () {
  // Browser-specific validation
  const workerId = this.parameters?.workerId || 'default';
  const currentUrl = await driverManager.getCurrentUrl(workerId);
  expect(currentUrl).to.not.include('/login');
});

Then('login should work correctly in Firefox', async function () {
  // Browser-specific validation
  const workerId = this.parameters?.workerId || 'default';
  const currentUrl = await driverManager.getCurrentUrl(workerId);
  expect(currentUrl).to.not.include('/login');
});
