@web @search
Feature: Search Functionality
  As a user
  I want to search for products and content
  So that I can find what I'm looking for quickly

  Background:
    Given I am on the home page
    And the search functionality is available

  @smoke @positive
  Scenario: Basic product search
    When I search for "playwright"
    Then I should see search results for "playwright"
    And the results should be relevant to "playwright"
    And each result should contain the search term

  @positive
  Scenario: Search with filters
    When I search for "automation"
    And I apply category filter "Software"
    And I apply price filter "$50 - $200"
    Then I should see filtered results
    And all results should match the applied filters
    And the filter count should be displayed

  @negative
  Scenario: Search with no results
    When I search for "xyz123nonexistent"
    Then I should see "No results found" message
    And I should see search suggestions
    And I should see related categories

  @positive
  Scenario: Search autocomplete
    When I type "play" in the search box
    Then I should see search suggestions
    And suggestions should include "playwright"
    And I can select a suggestion with keyboard

  @performance
  Scenario: Search performance
    When I search for "testing"
    Then the search results should load within 3 seconds
    And I should see at least 5 results
    And the page should remain responsive

  @positive
  Scenario Outline: Search with different product categories
    When I search for "<product>"
    Then I should see results for "<product>"
    And the results count should be greater than 0
    And results should be sorted by relevance

    Examples:
      | product      |
      | framework    |
      | testing      |
      | automation   |
      | javascript   |
      | debugging    |

  @edge-case
  Scenario: Search with special characters
    When I search for "playwright & automation"
    Then I should see relevant results
    And special characters should be handled properly
    And the search term should be highlighted in results

  @mobile @android
  Scenario: Mobile search on Android
    Given I am using Android mobile device
    When I tap on search icon
    And I enter "playwright" in mobile search
    Then I should see mobile-optimized search results
    And the results should be easy to navigate on mobile

  @mobile @ios
  Scenario: Mobile search on iOS
    Given I am using iOS mobile device
    When I tap on search icon
    And I enter "testing" in mobile search
    Then I should see mobile-optimized search results
    And the search interface should follow iOS design patterns

  @cross-browser @chromium
  Scenario: Search functionality in Chromium browser
    When I search for "automation framework"
    Then search should work correctly in Chromium
    And all features should be fully functional

  @cross-browser @firefox
  Scenario: Search functionality in Firefox browser
    When I search for "automation framework"
    Then search should work correctly in Firefox
    And the search experience should be consistent

  @api
  Scenario: Search via API
    When I send a search request to the API for "playwright"
    Then I should receive search results in JSON format
    And the response should include result metadata
    And the API response time should be under 1 second

  @accessibility
  Scenario: Search accessibility
    Then the search form should be accessible
    And the search button should have proper aria-labels
    And search results should be announced to screen readers
    And keyboard navigation should work properly

  @advanced
  Scenario: Advanced search functionality
    When I open advanced search
    And I enter "playwright" in title field
    And I select "2023" as publication year
    And I select "JavaScript" as programming language
    And I perform advanced search
    Then I should see results matching all criteria
    And advanced filters should be clearly displayed

  @pagination
  Scenario: Search results pagination
    When I search for "test"
    And I see more than 10 results
    Then I should see pagination controls
    When I click on page 2
    Then I should see the next set of results
    And the page number should be highlighted

  @sorting
  Scenario Outline: Search results sorting
    When I search for "framework"
    And I sort results by "<sort_option>"
    Then the results should be sorted by "<sort_option>"
    And the sorting option should be visually indicated

    Examples:
      | sort_option |
      | relevance   |
      | newest      |
      | price_low   |
      | price_high  |
      | popularity  |

  @filters
  Scenario: Multiple filter combinations
    When I search for "testing"
    And I apply brand filter "Microsoft"
    And I apply rating filter "4 stars and above"
    And I apply availability filter "In stock"
    Then I should see results matching all filters
    And I should be able to remove individual filters
    And the filter count should update accordingly

  @visual
  Scenario: Search results visual layout
    When I search for "playwright"
    Then the search results should have consistent layout
    And product images should be properly displayed
    And the layout should match the visual design specifications

  @responsive @tablet
  Scenario: Search on tablet device
    Given I am using a tablet device
    When I search for "automation"
    Then the search interface should be optimized for tablet
    And results should be displayed in an appropriate grid
    And touch interactions should work smoothly

  @search-history
  Scenario: Search history functionality
    When I search for "playwright"
    And I search for "testing"
    And I click on search history
    Then I should see my recent searches
    And I can click on a previous search to repeat it

  @voice-search
  Scenario: Voice search functionality
    Given voice search is supported
    When I activate voice search
    And I say "playwright testing"
    Then the search should be performed with voice input
    And results should be the same as text search

  @saved-searches
  Scenario: Save and manage searches
    When I search for "playwright automation"
    And I save this search
    Then the search should be added to my saved searches
    And I should be able to access saved searches later
    And I should be able to delete saved searches

  @real-time
  Scenario: Real-time search suggestions
    When I start typing "play" in the search box
    Then I should see real-time suggestions
    And suggestions should update as I type
    And I should see suggestion categories

  @zero-results
  Scenario: Zero results with suggestions
    When I search for a term with no results
    Then I should see "No results found" message
    And I should see "Did you mean" suggestions
    And I should see alternative search terms
    And I should see popular categories as fallback
