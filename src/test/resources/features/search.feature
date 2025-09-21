@web @search
Feature: Search Functionality
  As a user
  I want to search for products
  So that I can find what I'm looking for

  Background:
    Given I am on the home page
    And the search functionality is available

  @smoke @positive
  Scenario: Basic product search
    When I search for "laptop"
    Then I should see search results for "laptop"
    And the results should be relevant to "laptop"

  @positive
  Scenario: Search with filters
    When I search for "smartphone"
    And I apply price filter "$100 - $500"
    And I apply brand filter "Samsung"
    Then I should see filtered results
    And all results should match the applied filters

  @negative
  Scenario: Search with no results
    When I search for "xyz123nonexistent"
    Then I should see "No results found" message
    And I should see search suggestions

  @positive
  Scenario: Search autocomplete
    When I type "lap" in the search box
    Then I should see search suggestions
    And suggestions should include "laptop"

  @performance
  Scenario: Search performance
    When I search for "camera"
    Then the search results should load within 3 seconds
    And I should see at least 10 results

  @positive
  Scenario Outline: Search with different product categories
    When I search for "<product>"
    Then I should see results for "<product>"
    And the results count should be greater than 0

    Examples:
      | product    |
      | headphones |
      | tablet     |
      | monitor    |
      | keyboard   |
      | mouse      |

  @edge_case
  Scenario: Search with special characters
    When I search for "laptop & accessories"
    Then I should see relevant results
    And special characters should be handled properly

  @mobile @android
  Scenario: Mobile search on Android
    Given I am using Android mobile device
    When I tap on search icon
    And I enter "smartphone" in mobile search
    Then I should see mobile search results

  @cross_browser @chrome
  Scenario: Search functionality in Chrome browser
    When I search for "wireless headphones"
    Then search should work correctly in Chrome

  @cross_browser @firefox
  Scenario: Search functionality in Firefox browser
    When I search for "wireless headphones"
    Then search should work correctly in Firefox
