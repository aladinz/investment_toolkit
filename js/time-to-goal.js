/**
 * Time-to-Goal Calculator
 * Calculates time required to reach a financial goal
 */

// Global variable to store the chart instance
let goalChart = null;

/**
 * Calculates time to reach a financial goal with monthly data
 * @param {number} currentBalance - Starting balance
 * @param {number} monthlyContribution - Monthly contribution amount
 * @param {number} annualRate - Annual interest rate (as percentage)
 * @param {number} targetAmount - Target portfolio value
 * @param {number} compoundingFrequency - Number of times interest compounds per year
 * @returns {object} Object containing totalMonths, totalYears, remainingMonths, totalContributions, totalGrowth, and monthlyData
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
            finalBalance: currentBalance,
            monthlyData: [{
                month: 0,
                balance: currentBalance,
                contributions: currentBalance,
                growth: 0
            }]
        };
    }
    
    // Check if goal is reachable
    if (monthlyContribution === 0 && r === 0) {
        // No growth and no contributions - goal unreachable
        return null;
    }
    
    // Iteratively calculate month by month and build data points
    let balance = currentBalance;
    let months = 0;
    let totalContributed = currentBalance;
    const maxMonths = 100 * 12; // 100 years max to prevent infinite loops
    const monthlyData = [];
    
    // Record starting point
    monthlyData.push({
        month: 0,
        balance: balance,
        contributions: totalContributed,
        growth: 0
    });
    
    while (balance < targetAmount && months < maxMonths) {
        // Add monthly contribution
        balance += monthlyContribution;
        totalContributed += monthlyContribution;
        
        // Apply monthly compound interest
        if (effectiveMonthlyRate > 0) {
            balance *= (1 + effectiveMonthlyRate);
        }
        
        months++;
        
        // Record data every 3 months or at the end
        if (months % 3 === 0 || balance >= targetAmount) {
            monthlyData.push({
                month: months,
                balance: balance,
                contributions: totalContributed,
                growth: balance - totalContributed
            });
        }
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
        finalBalance: balance,
        monthlyData: monthlyData
    };
}

/**
 * Creates or updates the goal progress chart
 * @param {number} targetAmount - The target amount to reach
 * @param {Array} monthlyData - Array of monthly data points
 */
function createOrUpdateChart(targetAmount, monthlyData) {
    const canvas = document.getElementById('goal-chart');
    if (!canvas) {
        console.error('goal-chart canvas not found');
        return;
    }
    
    const ctx = canvas.getContext('2d');
    
    // Get current theme
    const theme = getCurrentTheme();
    const isDark = theme === 'dark';
    
    // Theme-aware colors
    const textColor = isDark ? '#9ca3af' : '#64748b';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(148, 163, 184, 0.2)';
    const balanceColor = isDark ? '#6366f1' : '#4f46e5';
    const targetColor = isDark ? '#f97316' : '#ea580c';
    
    const labels = monthlyData.map((d, idx) => {
        const months = d.month;
        const years = Math.floor(months / 12);
        const remainMonths = months % 12;
        if (months === 0) return 'Start';
        if (remainMonths === 0) return `${years}y`;
        return `${years}y ${remainMonths}m`;
    });
    
    const balanceData = monthlyData.map(d => d.balance);
    const targetData = monthlyData.map(d => targetAmount);
    
    // Destroy existing chart if it exists
    if (goalChart) {
        goalChart.destroy();
    }
    
    // Check if Chart library is available
    if (typeof Chart === 'undefined') {
        console.error('Chart.js library not loaded');
        return;
    }
    
    // Create new chart
    goalChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Your Balance',
                    data: balanceData,
                    borderColor: balanceColor,
                    backgroundColor: 'transparent',
                    borderWidth: 2.5,
                    fill: false,
                    tension: 0.4,
                    pointRadius: 4,
                    pointHoverRadius: 7,
                    pointBackgroundColor: balanceColor,
                    pointBorderColor: balanceColor,
                    pointHoverBackgroundColor: balanceColor,
                    pointHoverBorderColor: '#ffffff',
                    pointHoverBorderWidth: 2
                },
                {
                    label: 'Target Goal',
                    data: targetData,
                    borderColor: targetColor,
                    backgroundColor: 'transparent',
                    borderWidth: 2.5,
                    borderDash: [5, 5],
                    fill: false,
                    tension: 0.4,
                    pointRadius: 0,
                    pointHoverRadius: 0,
                    pointBackgroundColor: targetColor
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
    
    // Create or update chart with target amount
    const targetAmount = parseFloat(document.getElementById('target-amount').value);
    createOrUpdateChart(targetAmount, results.monthlyData);
    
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
function initializeCalculator() {
    // Initialize theme
    initializeTheme();
    
    // Set up theme toggle
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            toggleTheme();
            // Recreate chart with new theme colors if it exists
            if (goalChart) {
                const targetAmount = parseFloat(document.getElementById('target-amount').value);
                const monthlyData = [];
                const datasets = goalChart.data.datasets;
                const labels = goalChart.data.labels;
                for (let i = 0; i < labels.length; i++) {
                    monthlyData.push({
                        month: i * 3,
                        balance: datasets[0].data[i],
                        contributions: datasets[0].data[i],
                        growth: 0
                    });
                }
                setTimeout(() => createOrUpdateChart(targetAmount, monthlyData), 100);
            }
        });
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
    document.addEventListener('DOMContentLoaded', initializeCalculator);
} else {
    // DOM is already loaded
    initializeCalculator();
}
