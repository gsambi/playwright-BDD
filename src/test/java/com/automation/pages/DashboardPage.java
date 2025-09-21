package com.automation.pages;

import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;

/**
 * Dashboard Page Object Model class
 * Represents the main dashboard after successful login
 */
public class DashboardPage extends BasePage {
    
    @FindBy(className = "dashboard-container")
    private WebElement dashboardContainer;
    
    @FindBy(className = "welcome-message")
    private WebElement welcomeMessage;
    
    @FindBy(id = "userMenu")
    private WebElement userMenu;
    
    @FindBy(className = "main-navigation")
    private WebElement mainNavigation;
    
    @FindBy(id = "logoutButton")
    private WebElement logoutButton;
    
    public DashboardPage() {
        super();
    }
    
    /**
     * Check if dashboard is displayed
     * @return true if dashboard is displayed
     */
    public boolean isDashboardDisplayed() {
        try {
            return isElementDisplayed(dashboardContainer) && 
                   getCurrentUrl().contains("/dashboard");
        } catch (Exception e) {
            logger.warn("Dashboard not displayed: {}", e.getMessage());
            return false;
        }
    }
    
    /**
     * Check if welcome message is displayed
     * @return true if welcome message is displayed
     */
    public boolean isWelcomeMessageDisplayed() {
        try {
            return isElementDisplayed(welcomeMessage);
        } catch (Exception e) {
            return false;
        }
    }
    
    /**
     * Get welcome message text
     * @return Welcome message text
     */
    public String getWelcomeMessageText() {
        if (isWelcomeMessageDisplayed()) {
            return getText(welcomeMessage);
        }
        return "";
    }
    
    /**
     * Click logout button
     */
    public void logout() {
        if (isElementDisplayed(logoutButton)) {
            clickElement(logoutButton);
            logger.info("Clicked logout button");
        }
    }
}
