@web @regression
Feature: User Login Functionality
  As a user
  I want to be able to login to the application
  So that I can access my account

  Background:
    Given I am on the login page

  @smoke @positive
  Scenario: Successful login with valid credentials
    When I enter valid username and password
    And I click the login button
    Then I should be redirected to the dashboard
    And I should see welcome message

  @negative
  Scenario: Login failure with invalid credentials
    When I enter invalid username and password
    And I click the login button
    Then I should see an error message
    And I should remain on the login page

  @negative
  Scenario Outline: Login with different invalid credential combinations
    When I enter username "<username>" and password "<password>"
    And I click the login button
    Then I should see error message "<error_message>"

    Examples:
      | username           | password    | error_message              |
      | invalid@email.com  | validpass   | Invalid username or password |
      | valid@email.com    | wrongpass   | Invalid username or password |
      | ""                 | validpass   | Username is required        |
      | valid@email.com    | ""          | Password is required        |

  @positive
  Scenario: Remember me functionality
    When I enter valid username and password
    And I check the remember me checkbox
    And I click the login button
    Then I should be logged in successfully
    And my credentials should be remembered

  @positive
  Scenario: Forgot password link functionality
    When I click on forgot password link
    Then I should be redirected to password reset page
    And I should see password reset form

  @security
  Scenario: Account lockout after multiple failed attempts
    When I enter invalid credentials 3 times
    Then my account should be locked
    And I should see account locked message

  @mobile @android
  Scenario: Mobile login on Android device
    Given I am using Android mobile device
    When I enter valid mobile credentials
    And I tap the login button
    Then I should be logged in successfully on mobile

  @mobile @ios
  Scenario: Mobile login on iOS device
    Given I am using iOS mobile device
    When I enter valid mobile credentials
    And I tap the login button
    Then I should be logged in successfully on mobile

  @cross-browser @chromium
  Scenario: Login functionality in Chromium browser
    When I enter valid username and password
    And I click the login button
    Then login should work correctly in Chromium

  @cross-browser @firefox
  Scenario: Login functionality in Firefox browser
    When I enter valid username and password
    And I click the login button
    Then login should work correctly in Firefox

  @cross-browser @webkit
  Scenario: Login functionality in WebKit browser
    When I enter valid username and password
    And I click the login button
    Then login should work correctly in WebKit

  @accessibility
  Scenario: Login form accessibility
    Then the login form should be accessible
    And all form elements should have proper labels
    And the form should be keyboard navigable

  @performance
  Scenario: Login page performance
    Then the login page should load within 3 seconds
    And the login form should be interactive within 2 seconds

  @api
  Scenario: Login via API
    When I send a login request to the API
    Then I should receive a valid authentication token
    And the token should be valid for subsequent requests

  @visual
  Scenario: Login page visual regression
    Then the login page should match the visual baseline
    And there should be no visual differences

  @keyboard
  Scenario: Keyboard navigation on login form
    When I navigate the login form using only keyboard
    And I enter credentials using keyboard
    And I submit the form using Enter key
    Then I should be logged in successfully

  @responsive @tablet
  Scenario: Login on tablet device
    Given I am using a tablet device
    When I enter valid username and password
    And I click the login button
    Then I should be logged in successfully
    And the layout should be optimized for tablet

  @localization
  Scenario Outline: Login in different languages
    Given the application is set to "<language>" language
    When I enter valid username and password
    And I click the login button
    Then I should see the welcome message in "<language>"

    Examples:
      | language |
      | English  |
      | Spanish  |
      | French   |

  @edge-case
  Scenario: Login with extremely long credentials
    When I enter username with 100 characters
    And I enter password with 100 characters
    And I click the login button
    Then the system should handle long credentials gracefully

  @timeout
  Scenario: Login timeout handling
    Given the server response is delayed by 30 seconds
    When I attempt to login
    Then I should see an appropriate timeout message
    And the form should remain functional
