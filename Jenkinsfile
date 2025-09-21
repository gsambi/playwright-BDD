pipeline {
    agent any
    
    // Environment variables
    environment {
        NODE_VERSION = '18'
        NODE_HOME = tool 'NodeJS-18'
        PATH = "${NODE_HOME}/bin:${PATH}"
        
        // Test execution parameters
        EXECUTION_MODE = "${params.EXECUTION_MODE ?: 'scenario'}"
        BROWSER = "${params.BROWSER ?: 'chromium'}"
        PARALLEL_WORKERS = "${params.PARALLEL_WORKERS ?: '10'}"
        ENVIRONMENT = "${params.ENVIRONMENT ?: 'test'}"
        HEADLESS = "${params.HEADLESS ?: 'true'}"
        
        // Playwright specific
        PLAYWRIGHT_BROWSERS_PATH = "${WORKSPACE}/browsers"
        
        // Reporting
        TEST_RESULTS_PATH = 'test-results'
        SCREENSHOTS_PATH = 'test-results/screenshots'
        VIDEOS_PATH = 'test-results/videos'
        TRACES_PATH = 'test-results/traces'
    }
    
    // Build parameters
    parameters {
        choice(
            name: 'EXECUTION_MODE',
            choices: ['scenario', 'feature'],
            description: 'Test execution mode: scenario-level or feature-level parallel execution'
        )
        choice(
            name: 'BROWSER',
            choices: ['chromium', 'firefox', 'webkit', 'chrome', 'msedge', 'cross-browser'],
            description: 'Browser for test execution'
        )
        choice(
            name: 'PARALLEL_WORKERS',
            choices: ['1', '5', '10', '15', '20', '25'],
            description: 'Number of parallel workers'
        )
        choice(
            name: 'ENVIRONMENT',
            choices: ['development', 'staging', 'production'],
            description: 'Target environment for testing'
        )
        choice(
            name: 'TEST_SUITE',
            choices: ['smoke', 'regression', 'api', 'mobile', 'accessibility', 'performance', 'all'],
            description: 'Test suite to execute'
        )
        booleanParam(
            name: 'HEADLESS',
            defaultValue: true,
            description: 'Run tests in headless mode'
        )
        booleanParam(
            name: 'ENABLE_VIDEO_RECORDING',
            defaultValue: false,
            description: 'Enable video recording for test execution'
        )
        booleanParam(
            name: 'ENABLE_TRACING',
            defaultValue: true,
            description: 'Enable Playwright tracing for debugging'
        )
        booleanParam(
            name: 'SEND_EMAIL_REPORT',
            defaultValue: true,
            description: 'Send email notification with test results'
        )
        booleanParam(
            name: 'CLEANUP_OLD_ARTIFACTS',
            defaultValue: true,
            description: 'Clean up old test artifacts before execution'
        )
    }
    
    // Build triggers
    triggers {
        // Scheduled execution
        cron('H 2 * * 1-5') // Run at 2 AM on weekdays
        
        // Poll SCM for changes
        pollSCM('H/15 * * * *') // Check for changes every 15 minutes
    }
    
    options {
        // Build options
        buildDiscarder(logRotator(numToKeepStr: '30'))
        timeout(time: 3, unit: 'HOURS')
        retry(1)
        skipStagesAfterUnstable()
        
        // Parallel execution
        parallelsAlwaysFailFast()
        
        // Timestamps in console output
        timestamps()
        
        // Disable concurrent builds
        disableConcurrentBuilds()
    }
    
    stages {
        stage('Checkout & Setup') {
            steps {
                script {
                    echo "=== Playwright Cucumber Pipeline Started ==="
                    echo "Execution Mode: ${EXECUTION_MODE}"
                    echo "Browser: ${BROWSER}"
                    echo "Parallel Workers: ${PARALLEL_WORKERS}"
                    echo "Environment: ${ENVIRONMENT}"
                    echo "Test Suite: ${params.TEST_SUITE}"
                    echo "Headless: ${HEADLESS}"
                }
                
                // Checkout source code
                checkout scm
                
                // Display Git information
                script {
                    def gitCommit = sh(returnStdout: true, script: 'git rev-parse HEAD').trim()
                    def gitBranch = sh(returnStdout: true, script: 'git rev-parse --abbrev-ref HEAD').trim()
                    def gitAuthor = sh(returnStdout: true, script: 'git log -1 --pretty=format:"%an"').trim()
                    
                    echo "Git Commit: ${gitCommit}"
                    echo "Git Branch: ${gitBranch}"
                    echo "Git Author: ${gitAuthor}"
                    
                    currentBuild.description = "Branch: ${gitBranch} | Suite: ${params.TEST_SUITE} | Browser: ${BROWSER}"
                }
            }
        }
        
        stage('Environment Setup') {
            parallel {
                stage('Node.js & Dependencies') {
                    steps {
                        sh '''
                            echo "Node.js Version:"
                            node --version
                            echo "NPM Version:"
                            npm --version
                            
                            # Install dependencies
                            npm ci --silent
                            
                            # Verify installation
                            npm list --depth=0
                        '''
                    }
                }
                
                stage('Playwright Setup') {
                    steps {
                        sh '''
                            # Install Playwright browsers
                            npx playwright install --with-deps
                            
                            # Verify Playwright installation
                            npx playwright --version
                            
                            # List installed browsers
                            npx playwright install --dry-run
                        '''
                    }
                }
                
                stage('Environment Validation') {
                    steps {
                        sh '''
                            # Validate environment configuration
                            node -e "
                                const config = require('./src/config/ConfigManager').getInstance();
                                if (!config.validate()) {
                                    console.error('Configuration validation failed');
                                    process.exit(1);
                                }
                                console.log('Configuration validation passed');
                            "
                        '''
                    }
                }
            }
        }
        
        stage('Pre-Test Cleanup') {
            when {
                expression { params.CLEANUP_OLD_ARTIFACTS }
            }
            steps {
                sh '''
                    # Clean up old test artifacts
                    npm run clean
                    
                    # Create fresh directories
                    mkdir -p test-results/{screenshots,videos,traces,reports}
                    
                    echo "Cleanup completed"
                '''
            }
        }
        
        stage('Lint & Validation') {
            steps {
                sh '''
                    # Run ESLint
                    npm run lint
                    
                    # Check code formatting
                    npx prettier --check src/ features/
                '''
            }
        }
        
        stage('Test Execution') {
            parallel {
                stage('Scenario Level Tests') {
                    when {
                        expression { EXECUTION_MODE == 'scenario' }
                    }
                    steps {
                        script {
                            def testCommand = buildTestCommand('scenario')
                            sh testCommand
                        }
                    }
                }
                
                stage('Feature Level Tests') {
                    when {
                        expression { EXECUTION_MODE == 'feature' }
                    }
                    steps {
                        script {
                            def testCommand = buildTestCommand('feature')
                            sh testCommand
                        }
                    }
                }
                
                stage('Cross Browser Tests') {
                    when {
                        expression { BROWSER == 'cross-browser' }
                    }
                    steps {
                        script {
                            def browsers = ['chromium', 'firefox', 'webkit']
                            def parallelStages = [:]
                            
                            browsers.each { browser ->
                                parallelStages["Test on ${browser}"] = {
                                    sh """
                                        BROWSER=${browser} \\
                                        EXECUTION_MODE=scenario \\
                                        PARALLEL_WORKERS=${PARALLEL_WORKERS} \\
                                        HEADLESS=${HEADLESS} \\
                                        ENVIRONMENT=${ENVIRONMENT} \\
                                        npm test
                                    """
                                }
                            }
                            
                            parallel parallelStages
                        }
                    }
                }
                
                stage('Mobile Tests') {
                    when {
                        expression { params.TEST_SUITE == 'mobile' || params.TEST_SUITE == 'all' }
                    }
                    steps {
                        sh """
                            BROWSER=chromium \\
                            EXECUTION_MODE=scenario \\
                            PARALLEL_WORKERS=5 \\
                            HEADLESS=${HEADLESS} \\
                            ENVIRONMENT=${ENVIRONMENT} \\
                            npm run test:mobile
                        """
                    }
                }
                
                stage('API Tests') {
                    when {
                        expression { params.TEST_SUITE == 'api' || params.TEST_SUITE == 'all' }
                    }
                    steps {
                        sh """
                            EXECUTION_MODE=scenario \\
                            PARALLEL_WORKERS=${PARALLEL_WORKERS} \\
                            ENVIRONMENT=${ENVIRONMENT} \\
                            npm run test:api
                        """
                    }
                }
                
                stage('Accessibility Tests') {
                    when {
                        expression { params.TEST_SUITE == 'accessibility' }
                    }
                    steps {
                        sh """
                            BROWSER=chromium \\
                            EXECUTION_MODE=scenario \\
                            PARALLEL_WORKERS=5 \\
                            HEADLESS=${HEADLESS} \\
                            ENVIRONMENT=${ENVIRONMENT} \\
                            npx cucumber-js --tags '@accessibility'
                        """
                    }
                }
                
                stage('Performance Tests') {
                    when {
                        expression { params.TEST_SUITE == 'performance' }
                    }
                    steps {
                        sh """
                            BROWSER=chromium \\
                            EXECUTION_MODE=scenario \\
                            PARALLEL_WORKERS=3 \\
                            HEADLESS=true \\
                            ENVIRONMENT=${ENVIRONMENT} \\
                            npx cucumber-js --tags '@performance'
                        """
                    }
                }
            }
        }
        
        stage('Visual Regression Tests') {
            when {
                expression { params.TEST_SUITE == 'visual' || params.TEST_SUITE == 'all' }
            }
            steps {
                sh """
                    BROWSER=chromium \\
                    EXECUTION_MODE=scenario \\
                    PARALLEL_WORKERS=5 \\
                    HEADLESS=true \\
                    ENVIRONMENT=${ENVIRONMENT} \\
                    npx cucumber-js --tags '@visual'
                """
            }
        }
    }
    
    post {
        always {
            script {
                echo "Test execution completed"
                
                // Archive test artifacts
                archiveArtifacts artifacts: '''
                    test-results/**/*.json,
                    test-results/**/*.xml,
                    test-results/**/*.html,
                    test-results/screenshots/**/*.png,
                    test-results/videos/**/*.webm,
                    test-results/traces/**/*.zip,
                    logs/**/*.log
                ''', allowEmptyArchive: true
                
                // Publish test results
                publishTestResults testResultsPattern: 'test-results/**/*.xml'
                
                // Publish HTML reports
                publishHTML([
                    allowMissing: false,
                    alwaysLinkToLastBuild: true,
                    keepAll: true,
                    reportDir: 'test-results',
                    reportFiles: 'cucumber-report.html',
                    reportName: 'Cucumber HTML Report'
                ])
                
                // Publish Playwright report if available
                if (fileExists('test-results/playwright-report/index.html')) {
                    publishHTML([
                        allowMissing: false,
                        alwaysLinkToLastBuild: true,
                        keepAll: true,
                        reportDir: 'test-results/playwright-report',
                        reportFiles: 'index.html',
                        reportName: 'Playwright Report'
                    ])
                }
                
                // Calculate test metrics
                def testResults = readTestResults()
                echo "Test Results Summary:"
                echo "  Total: ${testResults.total}"
                echo "  Passed: ${testResults.passed}"
                echo "  Failed: ${testResults.failed}"
                echo "  Skipped: ${testResults.skipped}"
            }
        }
        
        success {
            script {
                echo "✅ All tests passed successfully!"
                
                if (params.SEND_EMAIL_REPORT) {
                    sendSuccessEmail()
                }
                
                // Clean up old artifacts to save space
                if (params.CLEANUP_OLD_ARTIFACTS) {
                    sh '''
                        # Keep only last 5 days of screenshots
                        find test-results/screenshots -name "*.png" -mtime +5 -delete || true
                        
                        # Keep only last 3 days of videos
                        find test-results/videos -name "*.webm" -mtime +3 -delete || true
                        
                        # Keep only last 7 days of logs
                        find logs -name "*.log" -mtime +7 -delete || true
                    '''
                }
            }
        }
        
        failure {
            script {
                echo "❌ Some tests failed!"
                
                // Archive failure artifacts with higher priority
                archiveArtifacts artifacts: '''
                    test-results/screenshots/**/*failure*.png,
                    test-results/videos/**/*.webm,
                    test-results/traces/**/*.zip,
                    logs/**/*error*.log
                ''', allowEmptyArchive: true
                
                if (params.SEND_EMAIL_REPORT) {
                    sendFailureEmail()
                }
            }
        }
        
        unstable {
            script {
                echo "⚠️ Tests completed with some failures"
                
                if (params.SEND_EMAIL_REPORT) {
                    sendUnstableEmail()
                }
            }
        }
        
        cleanup {
            script {
                // Browser cleanup
                sh '''
                    # Kill any remaining browser processes
                    pkill -f chromium || true
                    pkill -f firefox || true
                    pkill -f webkit || true
                    
                    # Clean up temp directories
                    rm -rf /tmp/playwright-* || true
                '''
                
                // Workspace cleanup for space management
                cleanWs(
                    cleanWhenAborted: true,
                    cleanWhenFailure: false, // Keep artifacts for debugging
                    cleanWhenNotBuilt: true,
                    cleanWhenSuccess: true,
                    cleanWhenUnstable: false, // Keep artifacts for debugging
                    deleteDirs: true,
                    patterns: [
                        [pattern: 'node_modules/', type: 'EXCLUDE'],
                        [pattern: 'browsers/', type: 'EXCLUDE'],
                        [pattern: 'test-results/', type: 'EXCLUDE']
                    ]
                )
            }
        }
    }
}

// Helper function to build test command
def buildTestCommand(executionMode) {
    def command = "npm test"
    
    // Override with specific test commands based on suite
    if (params.TEST_SUITE == 'smoke') {
        command = "npm run test:smoke"
    } else if (params.TEST_SUITE == 'regression') {
        command = "npm run test:regression"
    } else if (params.TEST_SUITE == 'mobile') {
        command = "npm run test:mobile"
    } else if (params.TEST_SUITE == 'api') {
        command = "npm run test:api"
    }
    
    // Add environment variables
    def envVars = [
        "BROWSER=${BROWSER}",
        "EXECUTION_MODE=${executionMode}",
        "PARALLEL_WORKERS=${PARALLEL_WORKERS}",
        "HEADLESS=${HEADLESS}",
        "ENVIRONMENT=${ENVIRONMENT}"
    ]
    
    // Add optional features
    if (params.ENABLE_VIDEO_RECORDING) {
        envVars.add("VIDEO_RECORDING=true")
    }
    
    if (params.ENABLE_TRACING) {
        envVars.add("TRACING=true")
    }
    
    return "${envVars.join(' ')} ${command}"
}

// Helper function to read test results
def readTestResults() {
    def results = [total: 0, passed: 0, failed: 0, skipped: 0]
    
    try {
        if (fileExists('test-results/cucumber-report.json')) {
            def jsonContent = readFile('test-results/cucumber-report.json')
            def testData = readJSON text: jsonContent
            
            testData.each { feature ->
                feature.elements.each { scenario ->
                    results.total++
                    def scenarioStatus = scenario.steps.every { step -> 
                        step.result.status == 'passed' || step.result.status == 'skipped'
                    }
                    
                    if (scenario.steps.any { step -> step.result.status == 'skipped' }) {
                        results.skipped++
                    } else if (scenarioStatus) {
                        results.passed++
                    } else {
                        results.failed++
                    }
                }
            }
        }
    } catch (Exception e) {
        echo "Error reading test results: ${e.message}"
    }
    
    return results
}

// Email notification functions
def sendSuccessEmail() {
    emailext (
        subject: "✅ Playwright Tests Successful - ${env.JOB_NAME} #${env.BUILD_NUMBER}",
        body: """
            <h2>Playwright Test Execution Completed Successfully</h2>
            <table border="1" cellpadding="5" cellspacing="0">
                <tr><td><strong>Job:</strong></td><td>${env.JOB_NAME}</td></tr>
                <tr><td><strong>Build Number:</strong></td><td>${env.BUILD_NUMBER}</td></tr>
                <tr><td><strong>Execution Mode:</strong></td><td>${EXECUTION_MODE}</td></tr>
                <tr><td><strong>Browser:</strong></td><td>${BROWSER}</td></tr>
                <tr><td><strong>Parallel Workers:</strong></td><td>${PARALLEL_WORKERS}</td></tr>
                <tr><td><strong>Environment:</strong></td><td>${ENVIRONMENT}</td></tr>
                <tr><td><strong>Test Suite:</strong></td><td>${params.TEST_SUITE}</td></tr>
                <tr><td><strong>Headless:</strong></td><td>${HEADLESS}</td></tr>
            </table>
            
            <h3>Links:</h3>
            <ul>
                <li><a href="${env.BUILD_URL}">View Build Details</a></li>
                <li><a href="${env.BUILD_URL}Cucumber_HTML_Report/">View Cucumber Report</a></li>
                <li><a href="${env.BUILD_URL}Playwright_Report/">View Playwright Report</a></li>
            </ul>
        """,
        mimeType: 'text/html',
        to: "${env.DEFAULT_RECIPIENTS}",
        attachLog: false
    )
}

def sendFailureEmail() {
    emailext (
        subject: "❌ Playwright Tests Failed - ${env.JOB_NAME} #${env.BUILD_NUMBER}",
        body: """
            <h2>Playwright Test Execution Failed</h2>
            <table border="1" cellpadding="5" cellspacing="0">
                <tr><td><strong>Job:</strong></td><td>${env.JOB_NAME}</td></tr>
                <tr><td><strong>Build Number:</strong></td><td>${env.BUILD_NUMBER}</td></tr>
                <tr><td><strong>Execution Mode:</strong></td><td>${EXECUTION_MODE}</td></tr>
                <tr><td><strong>Browser:</strong></td><td>${BROWSER}</td></tr>
                <tr><td><strong>Parallel Workers:</strong></td><td>${PARALLEL_WORKERS}</td></tr>
                <tr><td><strong>Environment:</strong></td><td>${ENVIRONMENT}</td></tr>
                <tr><td><strong>Test Suite:</strong></td><td>${params.TEST_SUITE}</td></tr>
            </table>
            
            <h3>Debugging Links:</h3>
            <ul>
                <li><a href="${env.BUILD_URL}">View Build Details</a></li>
                <li><a href="${env.BUILD_URL}Cucumber_HTML_Report/">View Test Report</a></li>
                <li><a href="${env.BUILD_URL}artifact/test-results/screenshots/">View Screenshots</a></li>
                <li><a href="${env.BUILD_URL}artifact/test-results/traces/">View Traces</a></li>
                <li><a href="${env.BUILD_URL}console">View Console Log</a></li>
            </ul>
            
            <p><strong>Recommended Actions:</strong></p>
            <ul>
                <li>Check test failure screenshots</li>
                <li>Review Playwright traces for failed tests</li>
                <li>Examine console logs for errors</li>
                <li>Verify environment configuration</li>
            </ul>
        """,
        mimeType: 'text/html',
        to: "${env.DEFAULT_RECIPIENTS}",
        attachLog: true
    )
}

def sendUnstableEmail() {
    emailext (
        subject: "⚠️ Playwright Tests Unstable - ${env.JOB_NAME} #${env.BUILD_NUMBER}",
        body: """
            <h2>Playwright Test Execution Completed with Issues</h2>
            <table border="1" cellpadding="5" cellspacing="0">
                <tr><td><strong>Job:</strong></td><td>${env.JOB_NAME}</td></tr>
                <tr><td><strong>Build Number:</strong></td><td>${env.BUILD_NUMBER}</td></tr>
                <tr><td><strong>Execution Mode:</strong></td><td>${EXECUTION_MODE}</td></tr>
                <tr><td><strong>Browser:</strong></td><td>${BROWSER}</td></tr>
                <tr><td><strong>Parallel Workers:</strong></td><td>${PARALLEL_WORKERS}</td></tr>
                <tr><td><strong>Environment:</strong></td><td>${ENVIRONMENT}</td></tr>
                <tr><td><strong>Test Suite:</strong></td><td>${params.TEST_SUITE}</td></tr>
            </table>
            
            <h3>Links:</h3>
            <ul>
                <li><a href="${env.BUILD_URL}">View Build Details</a></li>
                <li><a href="${env.BUILD_URL}Cucumber_HTML_Report/">View Test Report</a></li>
                <li><a href="${env.BUILD_URL}artifact/test-results/">View Test Artifacts</a></li>
            </ul>
        """,
        mimeType: 'text/html',
        to: "${env.DEFAULT_RECIPIENTS}",
        attachLog: false
    )
}