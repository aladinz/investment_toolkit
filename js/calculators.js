/**
 * Investment Calculators
 * Main calculator logic and DOM manipulation
 */

// Global variable to store the chart instance
let growthChart = null;

/**
 * Switches between calculator tabs
 * @param {string} tabId - The ID of the tab to activate
 */
function switchTab(tabId) {
    // Get all tabs and panels
    const tabs = document.querySelectorAll('.tab-button');
    const panels = document.querySelectorAll('.calculator-panel');
    
    // Remove active class from all tabs and panels
    tabs.forEach(tab => {
        tab.classList.remove('active');
        tab.setAttribute('aria-selected', 'false');
    });
    
    panels.forEach(panel => {
        panel.classList.remove('active');
    });
    
    // Add active class to selected tab and panel
    const activeTab = document.querySelector(`[data-tab="${tabId}"]`);
    const activePanel = document.getElementById(tabId);
    
    if (activeTab && activePanel) {
        activeTab.classList.add('active');
        activeTab.setAttribute('aria-selected', 'true');
        activePanel.classList.add('active');
        
        // Scroll to top smoothly when switching tabs
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
}

/**
 * Initializes tab navigation
 */
function initializeTabNavigation() {
    const tabButtons = document.querySelectorAll('.tab-button');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            const tabId = button.getAttribute('data-tab');
            switchTab(tabId);
        });
        
        // Keyboard navigation
        button.addEventListener('keydown', (e) => {
            const currentIndex = Array.from(tabButtons).indexOf(button);
            let targetIndex;
            
            switch (e.key) {
                case 'ArrowRight':
                    e.preventDefault();
                    targetIndex = (currentIndex + 1) % tabButtons.length;
                    tabButtons[targetIndex].click();
                    tabButtons[targetIndex].focus();
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    targetIndex = (currentIndex - 1 + tabButtons.length) % tabButtons.length;
                    tabButtons[targetIndex].click();
                    tabButtons[targetIndex].focus();
                    break;
                case 'Home':
                    e.preventDefault();
                    tabButtons[0].click();
                    tabButtons[0].focus();
                    break;
                case 'End':
                    e.preventDefault();
                    tabButtons[tabButtons.length - 1].click();
                    tabButtons[tabButtons.length - 1].focus();
                    break;
            }
        });
    });
}

/**
 * Calculates compound growth with regular contributions
 * @param {number} principal - Initial investment amount
 * @param {number} monthlyContribution - Monthly contribution amount
 * @param {number} annualRate - Annual interest rate (as percentage, e.g., 7 for 7%)
 * @param {number} years - Number of years to invest
 * @param {number} compoundingFrequency - Number of times interest compounds per year
 * @returns {object} Object containing finalValue, totalContributions, totalGrowth, and yearlyData
 */
function calculateCompoundGrowth(principal, monthlyContribution, annualRate, years, compoundingFrequency) {
    // Convert annual rate from percentage to decimal
    const r = annualRate / 100;
    const n = compoundingFrequency;
    const t = years;
    
    // Calculate future value of initial lump sum
    // Formula: A = P * (1 + r/n)^(n*t)
    const lumpSumFV = principal * Math.pow(1 + r / n, n * t);
    
    // Calculate future value of monthly contributions
    // Formula: FV = PMT * [((1 + r/n)^(n*t) - 1) / (r/n)]
    let contributionsFV = 0;
    
    if (monthlyContribution > 0 && r > 0) {
        // Monthly contributions need to be adjusted for compounding frequency
        // We compound at the specified frequency but contribute monthly
        const effectiveMonthlyRate = Math.pow(1 + r / n, n / 12) - 1;
        
        if (effectiveMonthlyRate > 0) {
            contributionsFV = monthlyContribution * 
                ((Math.pow(1 + effectiveMonthlyRate, years * 12) - 1) / effectiveMonthlyRate);
        } else {
            // If rate is 0, just sum contributions
            contributionsFV = monthlyContribution * years * 12;
        }
    } else if (monthlyContribution > 0 && r === 0) {
        // No interest, just sum contributions
        contributionsFV = monthlyContribution * years * 12;
    }
    
    // Calculate totals
    const finalValue = lumpSumFV + contributionsFV;
    const totalContributions = principal + (monthlyContribution * years * 12);
    const totalGrowth = finalValue - totalContributions;
    
    // Calculate yearly data for the chart
    const yearlyData = [];
    const effectiveMonthlyRate = r > 0 ? Math.pow(1 + r / n, n / 12) - 1 : 0;
    
    for (let year = 0; year <= years; year++) {
        const yearsElapsed = year;
        const monthsElapsed = year * 12;
        
        // Lump sum growth at this year
        const lumpSumAtYear = principal * Math.pow(1 + r / n, n * yearsElapsed);
        
        // Contributions growth at this year
        let contributionsAtYear = 0;
        if (monthsElapsed > 0 && effectiveMonthlyRate > 0) {
            contributionsAtYear = monthlyContribution * 
                ((Math.pow(1 + effectiveMonthlyRate, monthsElapsed) - 1) / effectiveMonthlyRate);
        } else if (monthsElapsed > 0) {
            contributionsAtYear = monthlyContribution * monthsElapsed;
        }
        
        const totalValue = lumpSumAtYear + contributionsAtYear;
        const totalContributed = principal + (monthlyContribution * monthsElapsed);
        const growth = totalValue - totalContributed;
        
        yearlyData.push({
            year: year,
            totalValue: totalValue,
            contributions: totalContributed,
            growth: growth
        });
    }
    
    return {
        finalValue: finalValue,
        totalContributions: totalContributions,
        totalGrowth: totalGrowth,
        yearlyData: yearlyData
    };
}

/**
 * Creates or updates the growth chart
 * @param {Array} yearlyData - Array of yearly data points
 */
function createOrUpdateChart(yearlyData) {
    const canvas = document.getElementById('growth-chart');
    const ctx = canvas.getContext('2d');
    
    // Get current theme
    const theme = getCurrentTheme();
    const isDark = theme === 'dark';
    
    // Theme-aware colors
    const textColor = isDark ? '#9ca3af' : '#64748b';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(148, 163, 184, 0.2)';
    const totalValueColor = isDark ? '#6366f1' : '#4f46e5';
    const contributionsColor = isDark ? '#10b981' : '#059669';
    
    const labels = yearlyData.map(d => `${d.year} yr`);
    const totalValueData = yearlyData.map(d => d.totalValue);
    const contributionsData = yearlyData.map(d => d.contributions);
    
    // Destroy existing chart if it exists
    if (growthChart) {
        growthChart.destroy();
    }
    
    // Create new chart
    growthChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Total Value',
                    data: totalValueData,
                    borderColor: totalValueColor,
                    backgroundColor: 'transparent',
                    borderWidth: 2.5,
                    fill: false,
                    tension: 0.4,
                    pointRadius: 4,
                    pointHoverRadius: 7,
                    pointBackgroundColor: totalValueColor,
                    pointBorderColor: totalValueColor,
                    pointHoverBackgroundColor: totalValueColor,
                    pointHoverBorderColor: '#ffffff',
                    pointHoverBorderWidth: 2
                },
                {
                    label: 'Principal + Contributions',
                    data: contributionsData,
                    borderColor: contributionsColor,
                    backgroundColor: 'transparent',
                    borderWidth: 2.5,
                    fill: false,
                    tension: 0.4,
                    pointRadius: 4,
                    pointHoverRadius: 7,
                    pointBackgroundColor: contributionsColor,
                    pointBorderColor: contributionsColor,
                    pointHoverBackgroundColor: contributionsColor,
                    pointHoverBorderColor: '#ffffff',
                    pointHoverBorderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    align: 'center',
                    labels: {
                        color: textColor,
                        font: {
                            size: 13,
                            family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                            weight: '500'
                        },
                        padding: 15,
                        usePointStyle: true,
                        pointStyle: 'circle',
                        boxWidth: 8,
                        boxHeight: 8
                    }
                },
                tooltip: {
                    backgroundColor: isDark ? 'rgba(21, 25, 50, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                    titleColor: textColor,
                    bodyColor: textColor,
                    borderColor: gridColor,
                    borderWidth: 1,
                    padding: 12,
                    displayColors: true,
                    boxPadding: 6,
                    usePointStyle: true,
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) {
                                label += ': ';
                            }
                            label += formatCurrency(context.parsed.y);
                            return label;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: gridColor,
                        drawBorder: false,
                        lineWidth: 1
                    },
                    ticks: {
                        color: textColor,
                        font: {
                            size: 11,
                            family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        },
                        padding: 8
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        color: gridColor,
                        drawBorder: false,
                        lineWidth: 1
                    },
                    ticks: {
                        color: textColor,
                        font: {
                            size: 11,
                            family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        },
                        padding: 8,
                        callback: function(value) {
                            if (value >= 1000) {
                                return '$' + (value / 1000).toFixed(0) + 'k';
                            }
                            return '$' + value.toFixed(0);
                        }
                    }
                }
            }
        }
    });
}

/**
 * Updates the results display with calculated values
 * @param {object} results - Object containing calculation results
 */
function displayResults(results) {
    const finalValueEl = document.getElementById('final-value');
    const totalContributionsEl = document.getElementById('total-contributions');
    const totalGrowthEl = document.getElementById('total-growth');
    const resultsContainer = document.getElementById('compound-results');
    
    // Update values with formatting
    finalValueEl.textContent = formatCurrency(results.finalValue);
    totalContributionsEl.textContent = formatCurrency(results.totalContributions);
    totalGrowthEl.textContent = formatCurrency(results.totalGrowth);
    
    // Create or update chart
    createOrUpdateChart(results.yearlyData);
    
    // Animate results
    animateResults(resultsContainer);
}

/**
 * Handles the compound calculator form submission
 * @param {Event} event - The form submit event
 */
function handleCompoundCalculatorSubmit(event) {
    event.preventDefault();
    
    // Get form elements
    const form = event.target;
    const inputs = form.querySelectorAll('input, select');
    
    // Validate all inputs
    let isValid = true;
    inputs.forEach(input => {
        if (input.tagName === 'INPUT') {
            if (!validateInput(input)) {
                isValid = false;
            }
        }
    });
    
    // If validation fails, stop here
    if (!isValid) {
        return;
    }
    
    // Get input values
    const principal = parseFloat(document.getElementById('initial-investment').value) || 0;
    const monthlyContribution = parseFloat(document.getElementById('monthly-contribution').value) || 0;
    const annualRate = parseFloat(document.getElementById('annual-rate').value) || 0;
    const years = parseInt(document.getElementById('years').value) || 0;
    const compoundingFrequency = parseInt(document.getElementById('compounding-frequency').value);
    
    // Calculate results
    const results = calculateCompoundGrowth(
        principal,
        monthlyContribution,
        annualRate,
        years,
        compoundingFrequency
    );
    
    // Display results
    displayResults(results);
}

/**
 * Calculates time to reach a financial goal
 * @param {number} currentBalance - Starting balance
 * @param {number} monthlyContribution - Monthly contribution amount
 * @param {number} annualRate - Annual interest rate (as percentage)
 * @param {number} targetAmount - Target portfolio value
 * @param {number} compoundingFrequency - Number of times interest compounds per year
 * @returns {object} Object containing totalMonths, totalYears, remainingMonths, totalContributions, and totalGrowth
 */
function calculateTimeToGoal(currentBalance, monthlyContribution, annualRate, targetAmount, compoundingFrequency) {
    // Convert annual rate from percentage to decimal
    const r = annualRate / 100;
    const n = compoundingFrequency;
    
    // Calculate effective monthly rate
    const effectiveMonthlyRate = r > 0 ? Math.pow(1 + r / n, n / 12) - 1 : 0;
    
    // If already at or above target
    if (currentBalance >= targetAmount) {
        return {
            totalMonths: 0,
            totalYears: 0,
            remainingMonths: 0,
            totalContributions: currentBalance,
            totalGrowth: 0,
            finalBalance: currentBalance
        };
    }
    
    // Check if goal is reachable
    if (monthlyContribution === 0 && r === 0) {
        // No growth and no contributions - goal unreachable
        return null;
    }
    
    // Iteratively calculate month by month
    let balance = currentBalance;
    let months = 0;
    let totalContributed = currentBalance;
    const maxMonths = 100 * 12; // 100 years max to prevent infinite loops
    
    while (balance < targetAmount && months < maxMonths) {
        // Add monthly contribution
        balance += monthlyContribution;
        totalContributed += monthlyContribution;
        
        // Apply monthly compound interest
        if (effectiveMonthlyRate > 0) {
            balance *= (1 + effectiveMonthlyRate);
        }
        
        months++;
    }
    
    // If we hit max months, goal might be unreachable
    if (months >= maxMonths) {
        return null;
    }
    
    const totalYears = Math.floor(months / 12);
    const remainingMonths = months % 12;
    const totalGrowth = balance - totalContributed;
    
    return {
        totalMonths: months,
        totalYears: totalYears,
        remainingMonths: remainingMonths,
        totalContributions: totalContributed,
        totalGrowth: totalGrowth,
        finalBalance: balance
    };
}

/**
 * Displays the time-to-goal results
 * @param {object} results - Object containing calculation results
 */
function displayTimeToGoalResults(results) {
    const timeRequiredEl = document.getElementById('time-required');
    const totalContributionsEl = document.getElementById('ttg-total-contributions');
    const totalGrowthEl = document.getElementById('ttg-total-growth');
    const resultsContainer = document.getElementById('time-to-goal-results');
    
    if (!results) {
        // Goal is unreachable
        timeRequiredEl.textContent = 'Goal unreachable';
        timeRequiredEl.style.fontSize = 'clamp(1.25rem, 3vw, 1.5rem)';
        totalContributionsEl.textContent = 'N/A';
        totalGrowthEl.textContent = 'N/A';
        animateResults(resultsContainer);
        return;
    }
    
    // Format and display time
    timeRequiredEl.textContent = formatTimeDuration(results.totalMonths);
    timeRequiredEl.style.fontSize = results.totalMonths === 0 ? 'clamp(1.25rem, 3vw, 1.5rem)' : 'clamp(1.75rem, 4.5vw, 2.25rem)';
    
    // Update values with formatting
    totalContributionsEl.textContent = formatCurrency(results.totalContributions);
    totalGrowthEl.textContent = formatCurrency(results.totalGrowth);
    
    // Animate results
    animateResults(resultsContainer);
}

/**
 * Handles the time-to-goal calculator form submission
 * @param {Event} event - The form submit event
 */
function handleTimeToGoalSubmit(event) {
    event.preventDefault();
    
    // Get form elements
    const form = event.target;
    const inputs = form.querySelectorAll('input, select');
    
    // Validate all inputs
    let isValid = true;
    inputs.forEach(input => {
        if (input.tagName === 'INPUT') {
            if (!validateInput(input)) {
                isValid = false;
            }
        }
    });
    
    // If validation fails, stop here
    if (!isValid) {
        return;
    }
    
    // Get input values
    const currentBalance = parseFloat(document.getElementById('current-balance').value) || 0;
    const monthlyContribution = parseFloat(document.getElementById('ttg-monthly-contribution').value) || 0;
    const annualRate = parseFloat(document.getElementById('ttg-annual-rate').value) || 0;
    const targetAmount = parseFloat(document.getElementById('target-amount').value);
    const compoundingFrequency = parseInt(document.getElementById('ttg-compounding-frequency').value);
    
    // Calculate results
    const results = calculateTimeToGoal(
        currentBalance,
        monthlyContribution,
        annualRate,
        targetAmount,
        compoundingFrequency
    );
    
    // Display results
    displayTimeToGoalResults(results);
}

/**
 * Sets up real-time validation on form inputs
 * @param {string} formId - The ID of the form to set up validation for
 */
function setupInputValidation(formId) {
    const form = document.getElementById(formId);
    if (!form) return;
    
    const inputs = form.querySelectorAll('input');
    
    inputs.forEach(input => {
        // Validate on blur (when user leaves the field)
        input.addEventListener('blur', function() {
            validateInput(this);
        });
        
        // Clear error on input (while user is typing)
        input.addEventListener('input', function() {
            if (this.classList.contains('error')) {
                clearError(this);
            }
        });
    });
}

/**
 * Initializes the calculator when DOM is ready
 */
function initializeCalculators() {
    // Initialize theme
    initializeTheme();
    
    // Initialize tab navigation
    initializeTabNavigation();
    
    // Set up theme toggle
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            toggleTheme();
            // Recreate chart with new theme colors if it exists
            if (growthChart) {
                const yearlyData = [];
                const datasets = growthChart.data.datasets;
                for (let i = 0; i < growthChart.data.labels.length; i++) {
                    yearlyData.push({
                        year: i,
                        contributions: datasets[0].data[i],
                        growth: datasets[1].data[i]
                    });
                }
                setTimeout(() => createOrUpdateChart(yearlyData), 100);
            }
        });
    }
    
    // Set up compound calculator
    const compoundForm = document.getElementById('compound-form');
    if (compoundForm) {
        compoundForm.addEventListener('submit', handleCompoundCalculatorSubmit);
        setupInputValidation('compound-form');
    }
    
    // Set up time-to-goal calculator
    const timeToGoalForm = document.getElementById('time-to-goal-form');
    if (timeToGoalForm) {
        timeToGoalForm.addEventListener('submit', handleTimeToGoalSubmit);
        setupInputValidation('time-to-goal-form');
    }
}

// Initialize when DOM is fully loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeCalculators);
} else {
    // DOM is already loaded
    initializeCalculators();
}
