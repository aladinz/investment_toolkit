/**
 * Investment Return Breakdown Calculator
 * Calculates and visualizes contributions vs. growth
 */

// Global variable to store the chart instance
let breakdownChart = null;

/**
 * Calculates investment breakdown showing contributions vs. growth
 * @param {number} principal - Initial investment amount
 * @param {number} monthlyContribution - Monthly contribution amount
 * @param {number} annualRate - Annual return rate (as percentage, e.g., 7 for 7%)
 * @param {number} years - Number of years to invest
 * @returns {object} Object containing contributions, growth, finalValue, and percentages
 */
function calculateInvestmentBreakdown(principal, monthlyContribution, annualRate, years) {
    // Convert annual rate from percentage to decimal
    const monthlyRate = (annualRate / 12) / 100;
    
    let balance = principal;
    let totalContributed = principal;
    
    // Loop through each month
    const totalMonths = years * 12;
    
    for (let month = 1; month <= totalMonths; month++) {
        // Apply monthly growth rate
        balance *= (1 + monthlyRate);
        
        // Add monthly contribution (after growth is applied)
        balance += monthlyContribution;
        totalContributed += monthlyContribution;
    }
    
    // Calculate totals
    const finalValue = balance;
    const totalGrowth = finalValue - totalContributed;
    const contributionPercent = (totalContributed / finalValue) * 100;
    const growthPercent = (totalGrowth / finalValue) * 100;
    
    return {
        totalContributions: totalContributed,
        totalGrowth: totalGrowth,
        finalValue: finalValue,
        contributionPercent: contributionPercent,
        growthPercent: growthPercent
    };
}

/**
 * Creates or updates the breakdown pie chart
 * @param {object} results - Calculation results with contribution and growth values
 */
function createOrUpdateChart(results) {
    const canvas = document.getElementById('breakdown-chart');
    if (!canvas) {
        console.error('breakdown-chart canvas not found');
        return;
    }
    
    const ctx = canvas.getContext('2d');
    
    // Get current theme
    const theme = getCurrentTheme();
    const isDark = theme === 'dark';
    
    // Theme-aware colors
    const textColor = isDark ? '#9ca3af' : '#64748b';
    const contributionColor = isDark ? '#10b981' : '#059669';
    const growthColor = isDark ? '#6366f1' : '#4f46e5';
    
    // Check if Chart library is available
    if (typeof Chart === 'undefined') {
        console.error('Chart.js library not loaded');
        return;
    }
    
    // Destroy existing chart if it exists
    if (breakdownChart) {
        breakdownChart.destroy();
    }
    
    // Create new pie chart
    breakdownChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Contributions', 'Market Growth'],
            datasets: [
                {
                    data: [results.totalContributions, results.totalGrowth],
                    backgroundColor: [contributionColor, growthColor],
                    borderColor: isDark ? '#1a1f3a' : '#f1f5f9',
                    borderWidth: 2,
                    hoverOffset: 8
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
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
                    borderColor: isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(148, 163, 184, 0.2)',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: true,
                    boxPadding: 6,
                    usePointStyle: true,
                    callbacks: {
                        label: function(context) {
                            let label = context.label || '';
                            if (label) {
                                label += ': ';
                            }
                            label += formatCurrency(context.parsed);
                            return label;
                        },
                        afterLabel: function(context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return `${percentage}%`;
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
    const totalContributionsEl = document.getElementById('total-contributions');
    const totalGrowthEl = document.getElementById('total-growth');
    const finalValueEl = document.getElementById('final-value');
    const contributionPercentEl = document.getElementById('contribution-percent');
    const growthPercentEl = document.getElementById('growth-percent');
    const resultsContainer = document.getElementById('breakdown-results');
    
    // Update values with formatting
    totalContributionsEl.textContent = formatCurrency(results.totalContributions);
    totalGrowthEl.textContent = formatCurrency(results.totalGrowth);
    finalValueEl.textContent = formatCurrency(results.finalValue);
    contributionPercentEl.textContent = results.contributionPercent.toFixed(1) + '%';
    growthPercentEl.textContent = results.growthPercent.toFixed(1) + '%';
    
    // Create or update chart
    createOrUpdateChart(results);
    
    // Animate results
    animateResults(resultsContainer);
}

/**
 * Handles the breakdown calculator form submission
 * @param {Event} event - The form submit event
 */
function handleBreakdownSubmit(event) {
    event.preventDefault();
    
    // Get form elements
    const form = event.target;
    const inputs = form.querySelectorAll('input');
    
    // Validate all inputs
    let isValid = true;
    inputs.forEach(input => {
        if (!validateInput(input)) {
            isValid = false;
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
    const years = parseInt(document.getElementById('investment-years').value) || 0;
    
    // Calculate results
    const results = calculateInvestmentBreakdown(
        principal,
        monthlyContribution,
        annualRate,
        years
    );
    
    // Display results
    displayResults(results);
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
function initializeCalculator() {
    // Initialize theme
    initializeTheme();
    
    // Set up theme toggle
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            toggleTheme();
            // Recreate chart with new theme colors if it exists
            if (breakdownChart) {
                const results = {
                    totalContributions: breakdownChart.data.datasets[0].data[0],
                    totalGrowth: breakdownChart.data.datasets[0].data[1],
                    finalValue: breakdownChart.data.datasets[0].data[0] + breakdownChart.data.datasets[0].data[1],
                    contributionPercent: (breakdownChart.data.datasets[0].data[0] / (breakdownChart.data.datasets[0].data[0] + breakdownChart.data.datasets[0].data[1])) * 100,
                    growthPercent: (breakdownChart.data.datasets[0].data[1] / (breakdownChart.data.datasets[0].data[0] + breakdownChart.data.datasets[0].data[1])) * 100
                };
                setTimeout(() => createOrUpdateChart(results), 100);
            }
        });
    }
    
    // Set up breakdown calculator
    const breakdownForm = document.getElementById('breakdown-form');
    if (breakdownForm) {
        breakdownForm.addEventListener('submit', handleBreakdownSubmit);
        setupInputValidation('breakdown-form');
    }
}

// Initialize when DOM is fully loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeCalculator);
} else {
    // DOM is already loaded
    initializeCalculator();
}
