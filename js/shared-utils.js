/**
 * Utility Functions for Investment Toolkit
 * Provides formatting and validation helpers
 */

/**
 * Formats a number as currency with thousands separators
 * @param {number} amount - The amount to format
 * @returns {string} Formatted currency string
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

// Attach to window for global access
window.formatCurrency = formatCurrency;

/**
 * Validates that a value is a positive number
 * @param {*} value - The value to validate
 * @returns {boolean} True if valid positive number
 */
function isPositiveNumber(value) {
    const num = parseFloat(value);
    return !isNaN(num) && num >= 0 && isFinite(num);
}

window.isPositiveNumber = isPositiveNumber;

/**
 * Validates that a value is within a range
 * @param {*} value - The value to validate
 * @param {number} min - Minimum value (inclusive)
 * @param {number} max - Maximum value (inclusive)
 * @returns {boolean} True if value is within range
 */
function isInRange(value, min, max) {
    const num = parseFloat(value);
    return !isNaN(num) && num >= min && num <= max && isFinite(num);
}

window.isInRange = isInRange;

/**
 * Shows an error message for a form field
 * @param {HTMLElement} input - The input element
 * @param {string} message - The error message to display
 */
function showError(input, message) {
    const errorElement = document.getElementById(`${input.id}-error`);
    if (errorElement) {
        errorElement.textContent = message;
        input.classList.add('error');
        input.setAttribute('aria-invalid', 'true');
    }
}

window.showError = showError;

/**
 * Clears the error message for a form field
 * @param {HTMLElement} input - The input element
 */
function clearError(input) {
    const errorElement = document.getElementById(`${input.id}-error`);
    if (errorElement) {
        errorElement.textContent = '';
        input.classList.remove('error');
        input.removeAttribute('aria-invalid');
    }
}

window.clearError = clearError;

/**
 * Validates a form input based on its constraints
 * @param {HTMLElement} input - The input element to validate
 * @returns {boolean} True if valid
 */
function validateInput(input) {
    clearError(input);
    
    const value = input.value.trim();
    const id = input.id;
    
    // Check if required
    if (input.hasAttribute('required') && value === '') {
        showError(input, 'This field is required');
        return false;
    }
    
    // Skip further validation if empty and not required
    if (value === '') {
        return true;
    }
    
    // Validate based on input type and id
    switch (id) {
        case 'initial-investment':
        case 'monthly-contribution':
        case 'annual-contribution':
        case 'current-balance':
        case 'ttg-monthly-contribution':
        case 'target-amount':
            if (!isPositiveNumber(value)) {
                showError(input, 'Please enter a valid positive number');
                return false;
            }
            break;
            
        case 'annual-rate':
        case 'ttg-annual-rate':
        case 'annual-return':
        case 'tax-rate':
        case 'expense-ratio':
            if (!isInRange(value, 0, 100)) {
                showError(input, 'Please enter a value between 0 and 100');
                return false;
            }
            break;
            
        case 'years':
        case 'investment-years':
            const years = parseInt(value);
            if (!Number.isInteger(years) || years < 1 || years > 100) {
                showError(input, 'Please enter a whole number between 1 and 100');
                return false;
            }
            break;
    }
    
    // Additional validation for time-to-goal
    if (id === 'target-amount') {
        const currentBalance = parseFloat(document.getElementById('current-balance')?.value || 0);
        const targetAmount = parseFloat(value);
        if (targetAmount <= currentBalance) {
            showError(input, 'Target must be greater than current balance');
            return false;
        }
    }
    
    return true;
}

window.validateInput = validateInput;

/**
 * Animates the results section when displayed
 * @param {HTMLElement} resultsElement - The results container element
 */
function animateResults(resultsElement) {
    // Reset animation
    resultsElement.style.animation = 'none';
    // Trigger reflow
    resultsElement.offsetHeight;
    // Reapply animation
    resultsElement.style.animation = 'fadeInSlideUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards';
}

window.animateResults = animateResults;

/**
 * Gets the current theme
 * @returns {string} Current theme ('dark' or 'light')
 */
function getCurrentTheme() {
    return localStorage.getItem('theme') || 'dark';
}

window.getCurrentTheme = getCurrentTheme;

/**
 * Sets the theme
 * @param {string} theme - Theme to set ('dark' or 'light')
 */
function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
}

window.setTheme = setTheme;

/**
 * Toggles between dark and light themes
 */
function toggleTheme() {
    const currentTheme = getCurrentTheme();
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
}

window.toggleTheme = toggleTheme;

/**
 * Initializes the theme on page load
 */
function initializeTheme() {
    const savedTheme = getCurrentTheme();
    setTheme(savedTheme);
}

window.initializeTheme = initializeTheme;

/**
 * Formats time duration as "X years, Y months"
 * @param {number} totalMonths - Total number of months
 * @returns {string} Formatted time string
 */
function formatTimeDuration(totalMonths) {
    const years = Math.floor(totalMonths / 12);
    const months = Math.round(totalMonths % 12);
    
    if (years === 0) {
        return `${months} ${months === 1 ? 'month' : 'months'}`;
    } else if (months === 0) {
        return `${years} ${years === 1 ? 'year' : 'years'}`;
    } else {
        return `${years} ${years === 1 ? 'year' : 'years'}, ${months} ${months === 1 ? 'month' : 'months'}`;
    }
}

window.formatTimeDuration = formatTimeDuration;
