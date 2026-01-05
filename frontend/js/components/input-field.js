/**
 * Input Field Component Utilities
 * Handles currency input formatting and validation
 */

/**
 * Create input field configuration
 * @param {Object} options - Field options
 * @param {string} options.id - Field ID
 * @param {string} options.label - Field label
 * @param {string} options.helpKey - Key for help content
 * @param {string} [options.helpText] - Optional help text below input
 * @param {string} [options.suffix='kr'] - Input suffix
 * @returns {Object} Input field configuration
 */
function createInputField(options) {
    return {
        id: options.id,
        label: options.label,
        helpKey: options.helpKey || options.id,
        helpText: options.helpText || '',
        suffix: options.suffix || 'kr',
        value: '',
    };
}

/**
 * Validate input value
 * @param {string} value - The input value
 * @param {Object} [options] - Validation options
 * @param {boolean} [options.required=false] - Whether field is required
 * @param {number} [options.min] - Minimum value
 * @param {number} [options.max] - Maximum value
 * @returns {Object} Validation result { valid: boolean, error: string|null }
 */
function validateInput(value, options = {}) {
    const num = parseNumber(value);
    
    if (options.required && (value === '' || value === null || value === undefined)) {
        return { valid: false, error: 'Detta fält är obligatoriskt' };
    }
    
    if (options.min !== undefined && num < options.min) {
        return { valid: false, error: `Värdet måste vara minst ${formatCurrency(options.min)}` };
    }
    
    if (options.max !== undefined && num > options.max) {
        return { valid: false, error: `Värdet får inte överstiga ${formatCurrency(options.max)}` };
    }
    
    return { valid: true, error: null };
}

/**
 * Format input on blur
 * @param {Event} event - The blur event
 * @returns {string} Formatted value
 */
function handleInputBlur(event) {
    const value = event.target.value;
    if (!value) return '';
    
    const num = parseNumber(value);
    return formatInputValue(num);
}


