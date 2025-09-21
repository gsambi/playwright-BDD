package com.automation.di;

import com.automation.config.ConfigurationManager;
import com.automation.driver.DriverManager;
import com.automation.driver.MobileDriverManager;
import com.automation.pages.BasePage;
import com.automation.utils.ScreenshotUtils;
import com.automation.utils.WaitUtils;
import org.picocontainer.DefaultPicoContainer;
import org.picocontainer.MutablePicoContainer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Dependency Injection Container using PicoContainer
 * Manages dependency injection for the test framework
 * Thread-safe and optimized for parallel execution
 */
public class DependencyInjector {
    private static final Logger logger = LoggerFactory.getLogger(DependencyInjector.class);
    private static volatile DependencyInjector instance;
    private static final Object lock = new Object();
    
    private final ThreadLocal<MutablePicoContainer> containerThreadLocal = new ThreadLocal<>();
    
    private DependencyInjector() {
        // Private constructor for singleton
    }
    
    /**
     * Thread-safe singleton instance getter
     * @return DependencyInjector instance
     */
    public static DependencyInjector getInstance() {
        if (instance == null) {
            synchronized (lock) {
                if (instance == null) {
                    instance = new DependencyInjector();
                }
            }
        }
        return instance;
    }
    
    /**
     * Initialize container for current thread
     */
    public void initializeContainer() {
        long threadId = Thread.currentThread().getId();
        logger.debug("Initializing dependency container for thread: {}", threadId);
        
        MutablePicoContainer container = new DefaultPicoContainer();
        
        // Register singleton instances
        container.addComponent(ConfigurationManager.class, ConfigurationManager.getInstance());
        container.addComponent(DriverManager.class, DriverManager.getInstance());
        container.addComponent(MobileDriverManager.class, MobileDriverManager.getInstance());
        
        // Register utility classes
        container.addComponent(WaitUtils.class);
        container.addComponent(ScreenshotUtils.class);
        
        // Register base page class
        container.addComponent(BasePage.class);
        
        containerThreadLocal.set(container);
        logger.debug("Dependency container initialized for thread: {}", threadId);
    }
    
    /**
     * Get container for current thread
     * @return MutablePicoContainer instance
     */
    public MutablePicoContainer getContainer() {
        MutablePicoContainer container = containerThreadLocal.get();
        if (container == null) {
            initializeContainer();
            container = containerThreadLocal.get();
        }
        return container;
    }
    
    /**
     * Get component instance from container
     * @param componentType Component class type
     * @param <T> Generic type
     * @return Component instance
     */
    public <T> T getComponent(Class<T> componentType) {
        MutablePicoContainer container = getContainer();
        T component = container.getComponent(componentType);
        
        if (component == null) {
            logger.warn("Component {} not found in container. Attempting to register and create.", componentType.getSimpleName());
            try {
                container.addComponent(componentType);
                component = container.getComponent(componentType);
            } catch (Exception e) {
                logger.error("Failed to create component {}: {}", componentType.getSimpleName(), e.getMessage());
                throw new RuntimeException("Failed to get component: " + componentType.getSimpleName(), e);
            }
        }
        
        return component;
    }
    
    /**
     * Register a component in the container
     * @param componentType Component class type
     * @param <T> Generic type
     */
    public <T> void registerComponent(Class<T> componentType) {
        MutablePicoContainer container = getContainer();
        try {
            container.addComponent(componentType);
            logger.debug("Component {} registered successfully", componentType.getSimpleName());
        } catch (Exception e) {
            logger.error("Failed to register component {}: {}", componentType.getSimpleName(), e.getMessage());
        }
    }
    
    /**
     * Register a component with a specific instance
     * @param componentType Component class type
     * @param instance Component instance
     * @param <T> Generic type
     */
    public <T> void registerComponent(Class<T> componentType, T instance) {
        MutablePicoContainer container = getContainer();
        try {
            container.addComponent(componentType, instance);
            logger.debug("Component {} registered with instance successfully", componentType.getSimpleName());
        } catch (Exception e) {
            logger.error("Failed to register component {} with instance: {}", componentType.getSimpleName(), e.getMessage());
        }
    }
    
    /**
     * Check if component is registered
     * @param componentType Component class type
     * @return true if component is registered
     */
    public boolean isComponentRegistered(Class<?> componentType) {
        MutablePicoContainer container = getContainer();
        return container.getComponent(componentType) != null;
    }
    
    /**
     * Remove component from container
     * @param componentType Component class type
     */
    public void removeComponent(Class<?> componentType) {
        MutablePicoContainer container = getContainer();
        try {
            container.removeComponent(componentType);
            logger.debug("Component {} removed successfully", componentType.getSimpleName());
        } catch (Exception e) {
            logger.error("Failed to remove component {}: {}", componentType.getSimpleName(), e.getMessage());
        }
    }
    
    /**
     * Clean up container for current thread
     */
    public void cleanupContainer() {
        long threadId = Thread.currentThread().getId();
        MutablePicoContainer container = containerThreadLocal.get();
        
        if (container != null) {
            try {
                container.dispose();
                logger.debug("Container disposed for thread: {}", threadId);
            } catch (Exception e) {
                logger.warn("Error while disposing container for thread {}: {}", threadId, e.getMessage());
            } finally {
                containerThreadLocal.remove();
            }
        }
    }
    
    /**
     * Get ConfigurationManager instance
     * @return ConfigurationManager instance
     */
    public ConfigurationManager getConfigurationManager() {
        return getComponent(ConfigurationManager.class);
    }
    
    /**
     * Get DriverManager instance
     * @return DriverManager instance
     */
    public DriverManager getDriverManager() {
        return getComponent(DriverManager.class);
    }
    
    /**
     * Get MobileDriverManager instance
     * @return MobileDriverManager instance
     */
    public MobileDriverManager getMobileDriverManager() {
        return getComponent(MobileDriverManager.class);
    }
    
    /**
     * Get WaitUtils instance
     * @return WaitUtils instance
     */
    public WaitUtils getWaitUtils() {
        return getComponent(WaitUtils.class);
    }
    
    /**
     * Get ScreenshotUtils instance
     * @return ScreenshotUtils instance
     */
    public ScreenshotUtils getScreenshotUtils() {
        return getComponent(ScreenshotUtils.class);
    }
    
    /**
     * Get BasePage instance
     * @return BasePage instance
     */
    public BasePage getBasePage() {
        return getComponent(BasePage.class);
    }
}
