package com.automation.steps;

import com.automation.data.TestDataManager;
import com.automation.di.DependencyInjector;
import com.automation.driver.DriverManager;
import com.automation.driver.MobileDriverManager;
import com.automation.pages.LoginPage;
import com.automation.pages.DashboardPage;
import io.cucumber.java.en.*;
import org.testng.Assert;

import java.util.Map;

/**
 * Step Definitions for Login Feature
 * Handles both web and mobile login scenarios
 */
public class LoginSteps {
    
    private final DependencyInjector di;
    private final TestDataManager testDataManager;
    private final DriverManager driverManager;
    private final MobileDriverManager mobileDriverManager;
    
    private LoginPage loginPage;
    private DashboardPage dashboardPage;
    
    public LoginSteps() {
        this.di = DependencyInjector.getInstance();
        this.testDataManager = TestDataManager.getInstance();
        this.driverManager = di.getDriverManager();
        this.mobileDriverManager = di.getMobileDriverManager();
    }
    
    @Given("I am on the login page")
    public void iAmOnTheLoginPage() {
        loginPage = new LoginPage();
        loginPage.navigateToLoginPage();
        Assert.assertTrue(loginPage.isLoginPageDisplayed(), "Login page should be displayed");
    }
    
    @Given("I am using Android mobile device")
    public void iAmUsingAndroidMobileDevice() {
        // Mobile driver should already be initialized in hooks
        Assert.assertTrue(mobileDriverManager.hasMobileDriver(), "Mobile driver should be initialized");
        loginPage = new LoginPage(); // Mobile version of login page
    }
    
    @Given("I am using iOS mobile device")
    public void iAmUsingIOSMobileDevice() {
        // Mobile driver should already be initialized in hooks
        Assert.assertTrue(mobileDriverManager.hasMobileDriver(), "Mobile driver should be initialized");
        loginPage = new LoginPage(); // Mobile version of login page
    }
    
    @When("I enter valid username and password")
    public void iEnterValidUsernameAndPassword() {
        Map<String, Object> userData = testDataManager.getUserData("valid_user");
        String username = userData.get("username").toString();
        String password = userData.get("password").toString();
        
        loginPage.enterUsername(username);
        loginPage.enterPassword(password);
    }
    
    @When("I enter invalid username and password")
    public void iEnterInvalidUsernameAndPassword() {
        Map<String, Object> userData = testDataManager.getUserData("invalid_user");
        String username = userData.get("username").toString();
        String password = userData.get("password").toString();
        
        loginPage.enterUsername(username);
        loginPage.enterPassword(password);
    }
    
    @When("I enter username {string} and password {string}")
    public void iEnterUsernameAndPassword(String username, String password) {
        loginPage.enterUsername(username);
        loginPage.enterPassword(password);
    }
    
    @When("I enter valid mobile credentials")
    public void iEnterValidMobileCredentials() {
        Map<String, Object> userData = testDataManager.getUserData("valid_user");
        String username = userData.get("username").toString();
        String password = userData.get("password").toString();
        
        loginPage.enterUsername(username);
        loginPage.enterPassword(password);
    }
    
    @When("I click the login button")
    public void iClickTheLoginButton() {
        loginPage.clickLoginButton();
    }
    
    @When("I tap the login button")
    public void iTapTheLoginButton() {
        loginPage.tapLoginButton(); // Mobile-specific action
    }
    
    @When("I check the remember me checkbox")
    public void iCheckTheRememberMeCheckbox() {
        loginPage.checkRememberMe();
    }
    
    @When("I click on forgot password link")
    public void iClickOnForgotPasswordLink() {
        loginPage.clickForgotPasswordLink();
    }
    
    @When("I enter invalid credentials {int} times")
    public void iEnterInvalidCredentialsTimes(int attempts) {
        Map<String, Object> userData = testDataManager.getUserData("invalid_user");
        String username = userData.get("username").toString();
        String password = userData.get("password").toString();
        
        for (int i = 0; i < attempts; i++) {
            loginPage.enterUsername(username);
            loginPage.enterPassword(password);
            loginPage.clickLoginButton();
            
            if (i < attempts - 1) {
                // Wait a bit between attempts
                try {
                    Thread.sleep(1000);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
        }
    }
    
    @Then("I should be redirected to the dashboard")
    public void iShouldBeRedirectedToTheDashboard() {
        dashboardPage = new DashboardPage();
        Assert.assertTrue(dashboardPage.isDashboardDisplayed(), 
                "User should be redirected to dashboard after successful login");
    }
    
    @Then("I should see welcome message")
    public void iShouldSeeWelcomeMessage() {
        Assert.assertTrue(dashboardPage.isWelcomeMessageDisplayed(), 
                "Welcome message should be displayed on dashboard");
    }
    
    @Then("I should see an error message")
    public void iShouldSeeAnErrorMessage() {
        Assert.assertTrue(loginPage.isErrorMessageDisplayed(), 
                "Error message should be displayed for invalid login");
    }
    
    @Then("I should remain on the login page")
    public void iShouldRemainOnTheLoginPage() {
        Assert.assertTrue(loginPage.isLoginPageDisplayed(), 
                "User should remain on login page after failed login");
    }
    
    @Then("I should see error message {string}")
    public void iShouldSeeErrorMessage(String expectedMessage) {
        String actualMessage = loginPage.getErrorMessage();
        Assert.assertEquals(actualMessage, expectedMessage, 
                "Error message should match expected message");
    }
    
    @Then("I should be logged in successfully")
    public void iShouldBeLoggedInSuccessfully() {
        Assert.assertTrue(loginPage.isLoginSuccessful(), 
                "User should be logged in successfully");
    }
    
    @Then("I should be logged in successfully on mobile")
    public void iShouldBeLoggedInSuccessfullyOnMobile() {
        Assert.assertTrue(loginPage.isMobileLoginSuccessful(), 
                "User should be logged in successfully on mobile");
    }
    
    @Then("my credentials should be remembered")
    public void myCredentialsShouldBeRemembered() {
        // This would typically involve checking local storage or cookies
        Assert.assertTrue(loginPage.areCredentialsRemembered(), 
                "User credentials should be remembered");
    }
    
    @Then("I should be redirected to password reset page")
    public void iShouldBeRedirectedToPasswordResetPage() {
        Assert.assertTrue(loginPage.isPasswordResetPageDisplayed(), 
                "User should be redirected to password reset page");
    }
    
    @Then("I should see password reset form")
    public void iShouldSeePasswordResetForm() {
        Assert.assertTrue(loginPage.isPasswordResetFormDisplayed(), 
                "Password reset form should be displayed");
    }
    
    @Then("my account should be locked")
    public void myAccountShouldBeLocked() {
        Assert.assertTrue(loginPage.isAccountLocked(), 
                "Account should be locked after multiple failed attempts");
    }
    
    @Then("I should see account locked message")
    public void iShouldSeeAccountLockedMessage() {
        Assert.assertTrue(loginPage.isAccountLockedMessageDisplayed(), 
                "Account locked message should be displayed");
    }
}
