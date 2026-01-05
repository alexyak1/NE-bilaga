/**
 * Format utilities for Swedish locale
 */

/**
 * Format a number as Swedish currency
 * @param {number} value - The value to format
 * @returns {string} Formatted string like "12 345 kr"
 */
function formatCurrency(value) {
    if (value === null || value === undefined || isNaN(value)) {
        return '0 kr';
    }
    
    const formatter = new Intl.NumberFormat('sv-SE', {
        style: 'decimal',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    });
    
    return `${formatter.format(value)} kr`;
}

/**
 * Parse a formatted number string to a number
 * Handles Swedish formatting (spaces as thousand separators)
 * @param {string|number} value - The value to parse
 * @returns {number} The parsed number
 */
function parseNumber(value) {
    if (typeof value === 'number') {
        return value;
    }
    
    if (!value || typeof value !== 'string') {
        return 0;
    }
    
    // Remove spaces, "kr" suffix, and other non-numeric characters except minus
    const cleaned = value
        .replace(/\s/g, '')
        .replace(/kr/gi, '')
        .replace(/[^\d-]/g, '');
    
    const parsed = parseInt(cleaned, 10);
    return isNaN(parsed) ? 0 : parsed;
}

/**
 * Format input value as user types (add thousand separators)
 * @param {string} value - The raw input value
 * @returns {string} Formatted value with spaces
 */
function formatInputValue(value) {
    const num = parseNumber(value);
    if (num === 0 && value !== '0') {
        return '';
    }
    
    return new Intl.NumberFormat('sv-SE', {
        style: 'decimal',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(num);
}


