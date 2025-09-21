const BasePage = require('./BasePage');

/**
 * Dashboard Page Object Model class for Playwright
 * Represents the main dashboard after successful login
 */
class DashboardPage extends BasePage {
  
  constructor(workerId = 'default', isMobile = false) {
    super(workerId, isMobile);
    
    // Page elements using modern selectors
    this.selectors = {
      // Dashboard elements
      dashboardContainer: '[data-testid="dashboard"], .dashboard-container, #dashboard, main[role="main"]',
      welcomeMessage: '[data-testid="welcome-message"], .welcome-message, .greeting, h1:has-text("Welcome")',
      userMenu: '[data-testid="user-menu"], .user-menu, #userMenu, [aria-label="User menu"]',
      mainNavigation: '[data-testid="main-nav"], .main-navigation, nav[role="navigation"]',
      logoutButton: '[data-testid="logout"], [role="button"][aria-label*="logout"], .logout-btn, #logoutButton',
      profileLink: '[data-testid="profile"], a[href*="profile"], .profile-link',
      settingsLink: '[data-testid="settings"], a[href*="settings"], .settings-link',
      
      // Dashboard content
      contentArea: '[data-testid="content"], .dashboard-content, .main-content, #content',
      sidebar: '[data-testid="sidebar"], .sidebar, aside[role="complementary"]',
      header: '[data-testid="header"], .dashboard-header, header[role="banner"]',
      footer: '[data-testid="footer"], .dashboard-footer, footer[role="contentinfo"]',
      
      // Dashboard widgets/sections
      statisticsSection: '[data-testid="statistics"], .stats-section, .dashboard-stats',
      recentActivity: '[data-testid="recent-activity"], .recent-activity, .activity-feed',
      notifications: '[data-testid="notifications"], .notifications, .alerts',
      quickActions: '[data-testid="quick-actions"], .quick-actions, .action-buttons',
      
      // Loading states
      loadingIndicator: '[data-testid="loading"], .loading, .spinner',
      loadingOverlay: '[data-testid="loading-overlay"], .loading-overlay'
    };
  }

  /**
   * Check if dashboard is displayed
   * @returns {Promise<boolean>} True if dashboard is displayed
   */
  async isDashboardDisplayed() {
    try {
      // Check for dashboard container
      const containerVisible = await this.isElementVisible(this.selectors.dashboardContainer, { timeout: 10000 });
      
      // Check URL doesn't contain login
      const currentUrl = await this.getCurrentUrl();
      const notOnLoginPage = !currentUrl.includes('/login');
      
      // Check for main navigation or content area
      const navigationVisible = await this.isElementVisible(this.selectors.mainNavigation, { timeout: 5000 });
      const contentVisible = await this.isElementVisible(this.selectors.contentArea, { timeout: 5000 });
      
      return containerVisible && notOnLoginPage && (navigationVisible || contentVisible);
    } catch (error) {
      this.logger.warn(`Dashboard not displayed: ${error.message}`);
      return false;
    }
  }

  /**
   * Wait for dashboard to load completely
   * @param {number} timeout - Timeout in milliseconds
   */
  async waitForDashboardLoad(timeout = null) {
    timeout = timeout || this.config.getTimeouts().navigation;
    
    // Wait for dashboard container
    await this.waitForElementVisible(this.selectors.dashboardContainer, timeout);
    
    // Wait for loading indicators to disappear
    try {
      await this.waitForElementHidden(this.selectors.loadingIndicator, 5000);
      await this.waitForElementHidden(this.selectors.loadingOverlay, 5000);
    } catch (error) {
      // Loading indicators may not be present
      this.logger.debug('No loading indicators found or they disappeared');
    }
    
    // Wait for network idle to ensure all content is loaded
    await this.waitForNetworkIdle();
    
    this.logger.info('Dashboard loaded completely');
  }

  /**
   * Check if welcome message is displayed
   * @returns {Promise<boolean>} True if welcome message is displayed
   */
  async isWelcomeMessageDisplayed() {
    try {
      return await this.isElementVisible(this.selectors.welcomeMessage, { timeout: 5000 });
    } catch (error) {
      return false;
    }
  }

  /**
   * Get welcome message text
   * @returns {Promise<string>} Welcome message text
   */
  async getWelcomeMessageText() {
    const welcomeVisible = await this.isWelcomeMessageDisplayed();
    if (welcomeVisible) {
      return await this.getElementText(this.selectors.welcomeMessage);
    }
    return '';
  }

  /**
   * Check if user menu is displayed
   * @returns {Promise<boolean>} True if user menu is displayed
   */
  async isUserMenuDisplayed() {
    try {
      return await this.isElementVisible(this.selectors.userMenu, { timeout: 5000 });
    } catch (error) {
      return false;
    }
  }

  /**
   * Click user menu to open dropdown
   */
  async clickUserMenu() {
    await this.waitForElementVisible(this.selectors.userMenu);
    await this.clickElement(this.selectors.userMenu);
    this.logger.info('Clicked user menu');
  }

  /**
   * Click logout button
   */
  async logout() {
    // Try to find logout button in user menu first
    const userMenuVisible = await this.isUserMenuDisplayed();
    if (userMenuVisible) {
      await this.clickUserMenu();
      // Wait for dropdown to appear
      await this.waitForTimeout(500);
    }
    
    const logoutVisible = await this.isElementVisible(this.selectors.logoutButton, { timeout: 5000 });
    if (logoutVisible) {
      await this.clickElement(this.selectors.logoutButton);
      this.logger.info('Clicked logout button');
      await this.waitForPageLoad();
    } else {
      this.logger.warn('Logout button not found');
      throw new Error('Logout button not found');
    }
  }

  /**
   * Navigate to profile page
   */
  async navigateToProfile() {
    const userMenuVisible = await this.isUserMenuDisplayed();
    if (userMenuVisible) {
      await this.clickUserMenu();
      await this.waitForTimeout(500);
    }
    
    await this.waitForElementVisible(this.selectors.profileLink);
    await this.clickElement(this.selectors.profileLink);
    this.logger.info('Navigated to profile page');
    await this.waitForPageLoad();
  }

  /**
   * Navigate to settings page
   */
  async navigateToSettings() {
    const userMenuVisible = await this.isUserMenuDisplayed();
    if (userMenuVisible) {
      await this.clickUserMenu();
      await this.waitForTimeout(500);
    }
    
    await this.waitForElementVisible(this.selectors.settingsLink);
    await this.clickElement(this.selectors.settingsLink);
    this.logger.info('Navigated to settings page');
    await this.waitForPageLoad();
  }

  /**
   * Check if main navigation is displayed
   * @returns {Promise<boolean>} True if main navigation is displayed
   */
  async isMainNavigationDisplayed() {
    try {
      return await this.isElementVisible(this.selectors.mainNavigation, { timeout: 5000 });
    } catch (error) {
      return false;
    }
  }

  /**
   * Get all navigation links
   * @returns {Promise<Array>} Array of navigation link texts
   */
  async getNavigationLinks() {
    const navigationVisible = await this.isMainNavigationDisplayed();
    if (!navigationVisible) {
      return [];
    }
    
    const links = await this.getAllElements(`${this.selectors.mainNavigation} a`);
    const linkTexts = [];
    
    for (const link of links) {
      const text = await link.textContent();
      if (text && text.trim()) {
        linkTexts.push(text.trim());
      }
    }
    
    return linkTexts;
  }

  /**
   * Click navigation link by text
   * @param {string} linkText - Text of the navigation link
   */
  async clickNavigationLink(linkText) {
    const navigationVisible = await this.isMainNavigationDisplayed();
    if (!navigationVisible) {
      throw new Error('Main navigation not found');
    }
    
    const linkSelector = `${this.selectors.mainNavigation} a:has-text("${linkText}")`;
    await this.waitForElementVisible(linkSelector);
    await this.clickElement(linkSelector);
    this.logger.info(`Clicked navigation link: ${linkText}`);
    await this.waitForPageLoad();
  }

  /**
   * Check if statistics section is displayed
   * @returns {Promise<boolean>} True if statistics section is displayed
   */
  async isStatisticsSectionDisplayed() {
    try {
      return await this.isElementVisible(this.selectors.statisticsSection, { timeout: 5000 });
    } catch (error) {
      return false;
    }
  }

  /**
   * Get statistics data
   * @returns {Promise<Array>} Array of statistics objects
   */
  async getStatisticsData() {
    const statsVisible = await this.isStatisticsSectionDisplayed();
    if (!statsVisible) {
      return [];
    }
    
    const statElements = await this.getAllElements(`${this.selectors.statisticsSection} .stat-item, ${this.selectors.statisticsSection} .metric`);
    const statistics = [];
    
    for (const statElement of statElements) {
      try {
        const label = await statElement.locator('.stat-label, .metric-label').textContent();
        const value = await statElement.locator('.stat-value, .metric-value').textContent();
        
        if (label && value) {
          statistics.push({
            label: label.trim(),
            value: value.trim()
          });
        }
      } catch (error) {
        // Skip if stat item doesn't have expected structure
        continue;
      }
    }
    
    return statistics;
  }

  /**
   * Check if recent activity section is displayed
   * @returns {Promise<boolean>} True if recent activity section is displayed
   */
  async isRecentActivityDisplayed() {
    try {
      return await this.isElementVisible(this.selectors.recentActivity, { timeout: 5000 });
    } catch (error) {
      return false;
    }
  }

  /**
   * Get recent activity items
   * @returns {Promise<Array>} Array of recent activity items
   */
  async getRecentActivityItems() {
    const activityVisible = await this.isRecentActivityDisplayed();
    if (!activityVisible) {
      return [];
    }
    
    const activityElements = await this.getAllElements(`${this.selectors.recentActivity} .activity-item, ${this.selectors.recentActivity} li`);
    const activities = [];
    
    for (const activityElement of activityElements) {
      const text = await activityElement.textContent();
      if (text && text.trim()) {
        activities.push(text.trim());
      }
    }
    
    return activities;
  }

  /**
   * Check if notifications are displayed
   * @returns {Promise<boolean>} True if notifications are displayed
   */
  async areNotificationsDisplayed() {
    try {
      return await this.isElementVisible(this.selectors.notifications, { timeout: 5000 });
    } catch (error) {
      return false;
    }
  }

  /**
   * Get notification count
   * @returns {Promise<number>} Number of notifications
   */
  async getNotificationCount() {
    const notificationsVisible = await this.areNotificationsDisplayed();
    if (!notificationsVisible) {
      return 0;
    }
    
    const notificationItems = await this.getAllElements(`${this.selectors.notifications} .notification-item, ${this.selectors.notifications} .alert`);
    return notificationItems.length;
  }

  /**
   * Get all notification messages
   * @returns {Promise<Array>} Array of notification messages
   */
  async getNotificationMessages() {
    const notificationsVisible = await this.areNotificationsDisplayed();
    if (!notificationsVisible) {
      return [];
    }
    
    const notificationElements = await this.getAllElements(`${this.selectors.notifications} .notification-item, ${this.selectors.notifications} .alert`);
    const messages = [];
    
    for (const notification of notificationElements) {
      const text = await notification.textContent();
      if (text && text.trim()) {
        messages.push(text.trim());
      }
    }
    
    return messages;
  }

  /**
   * Dismiss all notifications
   */
  async dismissAllNotifications() {
    const notificationsVisible = await this.areNotificationsDisplayed();
    if (!notificationsVisible) {
      return;
    }
    
    const dismissButtons = await this.getAllElements(`${this.selectors.notifications} .dismiss, ${this.selectors.notifications} .close`);
    
    for (const button of dismissButtons) {
      try {
        await button.click();
        await this.waitForTimeout(300); // Wait for animation
      } catch (error) {
        // Continue if button is no longer available
        continue;
      }
    }
    
    this.logger.info('Dismissed all notifications');
  }

  /**
   * Check if quick actions are displayed
   * @returns {Promise<boolean>} True if quick actions are displayed
   */
  async areQuickActionsDisplayed() {
    try {
      return await this.isElementVisible(this.selectors.quickActions, { timeout: 5000 });
    } catch (error) {
      return false;
    }
  }

  /**
   * Get available quick actions
   * @returns {Promise<Array>} Array of quick action button texts
   */
  async getQuickActions() {
    const quickActionsVisible = await this.areQuickActionsDisplayed();
    if (!quickActionsVisible) {
      return [];
    }
    
    const actionButtons = await this.getAllElements(`${this.selectors.quickActions} button, ${this.selectors.quickActions} a`);
    const actions = [];
    
    for (const button of actionButtons) {
      const text = await button.textContent();
      if (text && text.trim()) {
        actions.push(text.trim());
      }
    }
    
    return actions;
  }

  /**
   * Click quick action by text
   * @param {string} actionText - Text of the quick action button
   */
  async clickQuickAction(actionText) {
    const quickActionsVisible = await this.areQuickActionsDisplayed();
    if (!quickActionsVisible) {
      throw new Error('Quick actions not found');
    }
    
    const actionSelector = `${this.selectors.quickActions} button:has-text("${actionText}"), ${this.selectors.quickActions} a:has-text("${actionText}")`;
    await this.waitForElementVisible(actionSelector);
    await this.clickElement(actionSelector);
    this.logger.info(`Clicked quick action: ${actionText}`);
  }

  /**
   * Search within dashboard (if search functionality exists)
   * @param {string} searchTerm - Term to search for
   */
  async searchInDashboard(searchTerm) {
    const searchSelectors = [
      '[data-testid="search"]',
      '.search-input',
      'input[type="search"]',
      'input[placeholder*="search" i]'
    ];
    
    for (const selector of searchSelectors) {
      const searchVisible = await this.isElementVisible(selector, { timeout: 2000 });
      if (searchVisible) {
        await this.fillText(selector, searchTerm);
        await this.pressKey('Enter');
        this.logger.info(`Searched for: ${searchTerm}`);
        return;
      }
    }
    
    this.logger.warn('Search functionality not found on dashboard');
  }

  /**
   * Get dashboard page information
   * @returns {Promise<Object>} Dashboard page information
   */
  async getDashboardInfo() {
    const info = {
      title: await this.getPageTitle(),
      url: await this.getCurrentUrl(),
      welcomeMessage: await this.getWelcomeMessageText(),
      navigationLinks: await this.getNavigationLinks(),
      statisticsCount: (await this.getStatisticsData()).length,
      activityCount: (await this.getRecentActivityItems()).length,
      notificationCount: await this.getNotificationCount(),
      quickActionsCount: (await this.getQuickActions()).length
    };
    
    return info;
  }

  /**
   * Verify dashboard loaded successfully
   * @returns {Promise<boolean>} True if dashboard is properly loaded
   */
  async verifyDashboardLoaded() {
    try {
      // Check dashboard is displayed
      const dashboardDisplayed = await this.isDashboardDisplayed();
      if (!dashboardDisplayed) {
        return false;
      }
      
      // Wait for dashboard to load completely
      await this.waitForDashboardLoad();
      
      // Verify essential elements are present
      const navigationPresent = await this.isMainNavigationDisplayed();
      const userMenuPresent = await this.isUserMenuDisplayed();
      
      return navigationPresent || userMenuPresent;
    } catch (error) {
      this.logger.error(`Error verifying dashboard: ${error.message}`);
      return false;
    }
  }
}

module.exports = DashboardPage;
