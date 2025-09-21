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

  @cross-browser @chrome
  Scenario: Login functionality in Chrome browser
    When I enter valid username and password
    And I click the login button
    Then login should work correctly in Chrome

  @cross-browser @firefox
  Scenario: Login functionality in Firefox browser
    When I enter valid username and password
    And I click the login button
    Then login should work correctly in Firefox
