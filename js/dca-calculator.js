/**
 * Dollar-Cost Averaging (DCA) Calculator
 * Compares lump-sum investing vs. monthly DCA strategy
 */

// Global variable to store the chart instance
let dcaChart = null;

/**
 * Calculates DCA vs Lump Sum comparison
 * @param {number} totalAmount - Total amount to invest
 * @param {number} monthlyContribution - Monthly DCA contribution
 * @param {number} annualRate - Annual return rate (as percentage)
 * @param {number} years - Investment duration in years
 * @returns {object} Comparison data with monthly values for charting
 */
function calculateDCAComparison(totalAmount, monthlyContribution, annualRate, years) {
    const monthlyRate = (annualRate / 12) / 100;
    const totalMonths = years * 12;
    
    // Lump Sum: Invest entire amount at month 0
    let lumpSumValue = totalAmount;
    
    // DCA: Start with first contribution
    let dcaValue = monthlyContribution;
    let dcaInvested = monthlyContribution;
    
    // Monthly data for charting
    const monthlyData = [];
    
    // Record initial month
    monthlyData.push({
        month: 0,
        lumpSum: lumpSumValue,
        dca: dcaValue,
        dcaInvested: dcaInvested
    });
    
    // Simulate month by month
    for (let month = 1; month <= totalMonths; month++) {
        // Apply growth to lump sum
        lumpSumValue *= (1 + monthlyRate);
        
        // Apply growth to DCA portfolio
        dcaValue *= (1 + monthlyRate);
        
        // Add new DCA contribution
        dcaValue += monthlyContribution;
        dcaInvested += monthlyContribution;
        
        // Record every 6 months or at the end for better chart performance
        if (month % 6 === 0 || month === totalMonths) {
            monthlyData.push({
                month: month,
                lumpSum: lumpSumValue,
                dca: dcaValue,
                dcaInvested: dcaInvested
            });
        }
    }
    
    const totalInvested = totalAmount;
    const difference = dcaValue - lumpSumValue;
    
    return {
        lumpSumFinal: lumpSumValue,
        dcaFinal: dcaValue,
        totalInvested: totalInvested,
        difference: difference,
        monthlyData: monthlyData
    };
}

/**
 * Creates or updates the DCA comparison chart
 * @param {object} results - Calculation results with monthly data
 */
function createOrUpdateChart(results) {
    const canvas = document.getElementById('dca-chart');
    if (!canvas) {
        console.error('dca-chart canvas not found');
        return;
    }
    
    const ctx = canvas.getContext('2d');
    
    // Get current theme
    const theme = getCurrentTheme();
    const isDark = theme === 'dark';
    
    // Theme-aware colors
    const textColor = isDark ? '#9ca3af' : '#64748b';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(148, 163, 184, 0.2)';
    const lumpSumColor = isDark ? '#06b6d4' : '#0891b2';
    const dcaColor = isDark ? '#a855f7' : '#9333ea';
    
    // Check if Chart library is available
    if (typeof Chart === 'undefined') {
        console.error('Chart.js library not loaded');
        return;
    }
    
    // Destroy existing chart if it exists
    if (dcaChart) {
        dcaChart.destroy();
    }
    
    const labels = results.monthlyData.map(d => {
        const months = d.month;
        const years = Math.floor(months / 12);
        const remainMonths = months % 12;
        if (months === 0) return 'Start';
        if (remainMonths === 0) return `${years}y`;
        return `${years}y ${remainMonths}m`;
    });
    
    const lumpSumData = results.monthlyData.map(d => d.lumpSum);
    const dcaData = results.monthlyData.map(d => d.dca);
    
    // Determine responsive settings based on viewport width
    const isMobile = window.innerWidth < 768;
    const pointRadius = isMobile ? 3 : 4;
    const pointHoverRadius = isMobile ? 5 : 7;
    const borderWidth = isMobile ? 2 : 2.5;
    const tickFontSize = isMobile ? 9 : 11;
    const legendFontSize = isMobile ? 11 : 13;
    
    // Create new chart
    dcaChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Lump Sum',
                    data: lumpSumData,
                    borderColor: lumpSumColor,
                    backgroundColor: 'transparent',
                    borderWidth: borderWidth,
                    fill: false,
                    tension: 0.4,
                    pointRadius: pointRadius,
                    pointHoverRadius: pointHoverRadius,
                    pointBackgroundColor: lumpSumColor,
                    pointBorderColor: lumpSumColor,
                    pointHoverBackgroundColor: lumpSumColor,
                    pointHoverBorderColor: '#ffffff',
                    pointHoverBorderWidth: 2
                },
                {
                    label: 'Dollar-Cost Averaging',
                    data: dcaData,
                    borderColor: dcaColor,
                    backgroundColor: 'transparent',
                    borderWidth: borderWidth,
                    fill: false,
                    tension: 0.4,
                    pointRadius: pointRadius,
                    pointHoverRadius: pointHoverRadius,
                    pointBackgroundColor: dcaColor,
                    pointBorderColor: dcaColor,
                    pointHoverBackgroundColor: dcaColor,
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
function displayResults(results) {
    const lumpSumFinalEl = document.getElementById('lump-sum-final');
    const dcaFinalEl = document.getElementById('dca-final');
    const totalInvestedEl = document.getElementById('total-invested');
    const differenceEl = document.getElementById('difference');
    const winnerEl = document.getElementById('winner-text');
    const resultsContainer = document.getElementById('dca-results');
    
    // Update values with formatting
    lumpSumFinalEl.textContent = formatCurrency(results.lumpSumFinal);
    dcaFinalEl.textContent = formatCurrency(results.dcaFinal);
    totalInvestedEl.textContent = formatCurrency(results.totalInvested);
    
    // Format difference
    const absDifference = Math.abs(results.difference);
    const differencePercent = (Math.abs(results.difference) / results.lumpSumFinal * 100).toFixed(2);
    
    if (results.difference > 0) {
        differenceEl.textContent = `+${formatCurrency(results.difference)}`;
        differenceEl.style.color = 'var(--accent)';
        winnerEl.textContent = `✓ DCA performed better by ${formatCurrency(absDifference)} (${differencePercent}%)`;
        winnerEl.style.color = 'var(--accent)';
    } else if (results.difference < 0) {
        differenceEl.textContent = `${formatCurrency(results.difference)}`;
        differenceEl.style.color = '#ef4444';
        winnerEl.textContent = `✓ Lump Sum performed better by ${formatCurrency(absDifference)} (${differencePercent}%)`;
        winnerEl.style.color = '#ef4444';
    } else {
        differenceEl.textContent = '$0.00';
        winnerEl.textContent = '→ Both strategies resulted in the same value';
        winnerEl.style.color = 'var(--muted)';
    }
    
    // Create or update chart
    createOrUpdateChart(results);
    
    // Animate results
    animateResults(resultsContainer);
}

/**
 * Handles the DCA calculator form submission
 * @param {Event} event - The form submit event
 */
function handleDCASubmit(event) {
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
    const totalAmount = parseFloat(document.getElementById('total-amount').value) || 0;
    const monthlyContribution = parseFloat(document.getElementById('dca-monthly').value) || 0;
    const annualRate = parseFloat(document.getElementById('dca-annual-rate').value) || 0;
    const years = parseInt(document.getElementById('dca-years').value) || 0;
    
    // Calculate results
    const results = calculateDCAComparison(
        totalAmount,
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
            if (dcaChart) {
                const results = {
                    lumpSumFinal: dcaChart.data.datasets[0].data[dcaChart.data.datasets[0].data.length - 1],
                    dcaFinal: dcaChart.data.datasets[1].data[dcaChart.data.datasets[1].data.length - 1],
                    totalInvested: 0,
                    difference: 0,
                    monthlyData: []
                };
                
                // Reconstruct monthly data from chart
                for (let i = 0; i < dcaChart.data.labels.length; i++) {
                    results.monthlyData.push({
                        month: i * 6,
                        lumpSum: dcaChart.data.datasets[0].data[i],
                        dca: dcaChart.data.datasets[1].data[i],
                        dcaInvested: 0
                    });
                }
                
                setTimeout(() => createOrUpdateChart(results), 100);
            }
        });
    }
    
    // Set up DCA calculator
    const dcaForm = document.getElementById('dca-form');
    if (dcaForm) {
        dcaForm.addEventListener('submit', handleDCASubmit);
        setupInputValidation('dca-form');
    }
    
    // Add responsive resize handler for chart
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            // Recreate chart if it exists to apply new responsive settings
            if (dcaChart) {
                const results = {
                    lumpSumFinal: dcaChart.data.datasets[0].data[dcaChart.data.datasets[0].data.length - 1],
                    dcaFinal: dcaChart.data.datasets[1].data[dcaChart.data.datasets[1].data.length - 1],
                    totalInvested: 0,
                    difference: 0,
                    monthlyData: []
                };
                
                // Reconstruct monthly data from chart
                for (let i = 0; i < dcaChart.data.labels.length; i++) {
                    results.monthlyData.push({
                        month: i * 6,
                        lumpSum: dcaChart.data.datasets[0].data[i],
                        dca: dcaChart.data.datasets[1].data[i],
                        dcaInvested: 0
                    });
                }
                
                createOrUpdateChart(results);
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
