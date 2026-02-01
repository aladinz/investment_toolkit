/**
 * Taxes & Fees Impact Calculator
 * Shows how taxes and expense ratios reduce investment returns over time
 */

// Global variable to store the chart instance
let taxesFeesChart = null;

/**
 * Calculates the impact of taxes and fees on investment growth
 * @param {number} initialInvestment - Starting investment amount
 * @param {number} annualContribution - Annual contribution amount
 * @param {number} annualReturn - Annual return rate (as percentage)
 * @param {number} taxRate - Tax rate on gains (as percentage)
 * @param {number} expenseRatio - Annual expense ratio (as percentage)
 * @param {number} years - Investment duration in years
 * @returns {object} Calculation results with monthly values for charting
 */
function calculateTaxesFeesImpact(initialInvestment, annualContribution, annualReturn, taxRate, expenseRatio, years) {
    // Convert annual rates to monthly rates
    const monthlyReturn = (annualReturn / 12) / 100;
    const monthlyExpenseRatio = (expenseRatio / 12) / 100; // Annualized ratio converted to monthly
    const monthlyContribution = annualContribution / 12;
    const totalMonths = years * 12;
    const taxRateDecimal = taxRate / 100;
    
    let valueNoDrag = initialInvestment;
    let valueWithDrag = initialInvestment;
    
    const monthlyData = [];
    
    // Record initial month
    monthlyData.push({
        month: 0,
        noDrag: valueNoDrag,
        withDrag: valueWithDrag
    });
    
    // Simulate month by month
    for (let month = 1; month <= totalMonths; month++) {
        // Scenario 1: No taxes or fees
        // Add monthly contribution, then apply monthly return
        valueNoDrag = (valueNoDrag + monthlyContribution) * (1 + monthlyReturn);
        
        // Scenario 2: With taxes and fees
        // 1. Subtract the monthly expense ratio from the return
        const adjustedReturn = monthlyReturn - monthlyExpenseRatio;
        
        // 2. Add monthly contribution
        valueWithDrag += monthlyContribution;
        
        // 3. Apply tax only to the gains portion
        const gain = valueWithDrag * adjustedReturn;
        const afterTaxGain = gain > 0 ? gain * (1 - taxRateDecimal) : gain;
        
        // 4. Update value with after-tax gain
        valueWithDrag = valueWithDrag + afterTaxGain;
        
        // Record every 3 months or at the end for better chart performance
        if (month % 3 === 0 || month === totalMonths) {
            monthlyData.push({
                month: month,
                noDrag: valueNoDrag,
                withDrag: valueWithDrag
            });
        }
    }
    
    const finalNoDrag = valueNoDrag;
    const finalWithDrag = valueWithDrag;
    const totalLost = finalNoDrag - finalWithDrag;
    const percentLost = (totalLost / finalNoDrag) * 100;
    
    return {
        finalNoDrag: finalNoDrag,
        finalWithDrag: finalWithDrag,
        totalLost: totalLost,
        percentLost: percentLost,
        monthlyData: monthlyData
    };
}

/**
 * Creates or updates the taxes/fees impact chart
 * @param {object} results - Calculation results with monthly data
 */
function createOrUpdateTaxesFeesChart(results) {
    const canvas = document.getElementById('taxesFeesChart');
    if (!canvas) {
        console.error('taxesFeesChart canvas not found');
        return;
    }
    
    const ctx = canvas.getContext('2d');
    
    // Get current theme
    const theme = getCurrentTheme();
    const isDark = theme === 'dark';
    
    // Theme-aware colors
    const textColor = isDark ? '#9ca3af' : '#64748b';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(148, 163, 184, 0.2)';
    const noDragColor = isDark ? '#06b6d4' : '#0891b2';
    const withDragColor = isDark ? '#f97316' : '#ea580c';
    
    // Check if Chart library is available
    if (typeof Chart === 'undefined') {
        console.error('Chart.js library not loaded');
        return;
    }
    
    // Destroy existing chart if it exists
    if (taxesFeesChart) {
        taxesFeesChart.destroy();
    }
    
    const labels = results.monthlyData.map(d => {
        const months = d.month;
        const years = Math.floor(months / 12);
        const remainMonths = months % 12;
        if (months === 0) return 'Start';
        if (remainMonths === 0) return `${years}y`;
        return `${years}y ${remainMonths}m`;
    });
    
    const noDragData = results.monthlyData.map(d => d.noDrag);
    const withDragData = results.monthlyData.map(d => d.withDrag);
    
    // Determine responsive settings based on viewport width
    const isMobile = window.innerWidth < 768;
    const pointRadius = isMobile ? 3 : 4;
    const pointHoverRadius = isMobile ? 5 : 7;
    const borderWidth = isMobile ? 2 : 2.5;
    const tickFontSize = isMobile ? 9 : 11;
    const legendFontSize = isMobile ? 11 : 13;
    
    // Create new chart
    taxesFeesChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'No Taxes/Fees',
                    data: noDragData,
                    borderColor: noDragColor,
                    backgroundColor: 'transparent',
                    borderWidth: borderWidth,
                    fill: false,
                    tension: 0.4,
                    pointRadius: pointRadius,
                    pointHoverRadius: pointHoverRadius,
                    pointBackgroundColor: noDragColor,
                    pointBorderColor: noDragColor,
                    pointHoverBackgroundColor: noDragColor,
                    pointHoverBorderColor: '#ffffff',
                    pointHoverBorderWidth: 2
                },
                {
                    label: 'With Taxes/Fees',
                    data: withDragData,
                    borderColor: withDragColor,
                    backgroundColor: 'transparent',
                    borderWidth: borderWidth,
                    fill: false,
                    tension: 0.4,
                    pointRadius: pointRadius,
                    pointHoverRadius: pointHoverRadius,
                    pointBackgroundColor: withDragColor,
                    pointBorderColor: withDragColor,
                    pointHoverBackgroundColor: withDragColor,
                    pointHoverBorderColor: '#ffffff',
                    pointHoverBorderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            animation: {
                duration: 1200,
                easing: 'easeOutQuart',
                delay: (context) => {
                    let delay = 0;
                    if (context.type === 'data') {
                        delay = context.dataIndex * 30 + context.datasetIndex * 100;
                    }
                    return delay;
                }
            },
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
                            size: legendFontSize,
                            family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                            weight: '500'
                        },
                        padding: isMobile ? 10 : 15,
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
                            size: tickFontSize,
                            family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        },
                        padding: 8,
                        maxRotation: isMobile ? 45 : 0,
                        minRotation: isMobile ? 45 : 0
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
                            size: tickFontSize,
                            family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                        },
                        padding: 8,
                        maxTicksLimit: isMobile ? 5 : 8,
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
function displayTaxesFeesResults(results) {
    const noDragEl = document.getElementById('no-drag-value');
    const withDragEl = document.getElementById('with-drag-value');
    const totalLostEl = document.getElementById('total-lost');
    const percentLostEl = document.getElementById('percent-lost');
    const impactTextEl = document.getElementById('impact-text');
    const resultsContainer = document.getElementById('taxesfees-results');
    
    // Update values with formatting
    noDragEl.textContent = formatCurrency(results.finalNoDrag);
    withDragEl.textContent = formatCurrency(results.finalWithDrag);
    totalLostEl.textContent = formatCurrency(results.totalLost);
    percentLostEl.textContent = results.percentLost.toFixed(2) + '%';
    
    // Format impact message
    if (results.percentLost > 0) {
        impactTextEl.textContent = `⚠ Taxes and fees will reduce your returns by ${results.percentLost.toFixed(2)}%`;
        impactTextEl.style.color = '#f97316';
    } else {
        impactTextEl.textContent = '✓ No impact from taxes and fees';
        impactTextEl.style.color = 'var(--accent)';
    }
    
    // Create or update chart
    createOrUpdateTaxesFeesChart(results);
    
    // Animate results
    animateResults(resultsContainer);
}

/**
 * Handles the taxes/fees calculator form submission
 * @param {Event} event - The form submit event
 */
function handleTaxesFeesSubmit(event) {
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
    const initialInvestment = parseFloat(document.getElementById('initial-investment').value) || 0;
    const annualContribution = parseFloat(document.getElementById('annual-contribution').value) || 0;
    const annualReturn = parseFloat(document.getElementById('annual-return').value) || 0;
    const taxRate = parseFloat(document.getElementById('tax-rate').value) || 0;
    const expenseRatio = parseFloat(document.getElementById('expense-ratio').value) || 0;
    const years = parseInt(document.getElementById('investment-years').value) || 0;
    
    // Calculate results
    const results = calculateTaxesFeesImpact(
        initialInvestment,
        annualContribution,
        annualReturn,
        taxRate,
        expenseRatio,
        years
    );
    
    // Display results
    displayTaxesFeesResults(results);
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
            if (taxesFeesChart) {
                const results = {
                    finalNoDrag: taxesFeesChart.data.datasets[0].data[taxesFeesChart.data.datasets[0].data.length - 1],
                    finalWithDrag: taxesFeesChart.data.datasets[1].data[taxesFeesChart.data.datasets[1].data.length - 1],
                    totalLost: 0,
                    percentLost: 0,
                    monthlyData: []
                };
                
                // Reconstruct monthly data from chart
                for (let i = 0; i < taxesFeesChart.data.labels.length; i++) {
                    results.monthlyData.push({
                        month: i * 3,
                        noDrag: taxesFeesChart.data.datasets[0].data[i],
                        withDrag: taxesFeesChart.data.datasets[1].data[i]
                    });
                }
                
                setTimeout(() => createOrUpdateTaxesFeesChart(results), 100);
            }
        });
    }
    
    // Set up taxes/fees calculator
    const taxesFeesForm = document.getElementById('taxesfees-form');
    if (taxesFeesForm) {
        taxesFeesForm.addEventListener('submit', handleTaxesFeesSubmit);
        setupInputValidation('taxesfees-form');
    }
    
    // Add responsive resize handler for chart
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            // Recreate chart if it exists to apply new responsive settings
            if (taxesFeesChart) {
                const results = {
                    finalNoDrag: taxesFeesChart.data.datasets[0].data[taxesFeesChart.data.datasets[0].data.length - 1],
                    finalWithDrag: taxesFeesChart.data.datasets[1].data[taxesFeesChart.data.datasets[1].data.length - 1],
                    totalLost: 0,
                    percentLost: 0,
                    monthlyData: []
                };
                
                // Reconstruct monthly data from chart
                for (let i = 0; i < taxesFeesChart.data.labels.length; i++) {
                    results.monthlyData.push({
                        month: i * 3,
                        noDrag: taxesFeesChart.data.datasets[0].data[i],
                        withDrag: taxesFeesChart.data.datasets[1].data[i]
                    });
                }
                
                createOrUpdateTaxesFeesChart(results);
            }
        }, 250);
    });
}

// Initialize when DOM is fully loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeCalculator);
} else {
    // DOM is already loaded
    initializeCalculator();
}
