/**
 * Revenue & Expenses Step Component
 * Input for total revenue and costs
 */

/**
 * Revenue & Expenses step configuration
 */
const revenueExpensesStep = {
    id: 1,
    title: 'Intäkter & Kostnader',
    description: 'Ange din totala omsättning och dina kostnader under räkenskapsåret.',
    fields: [
        {
            id: 'revenue',
            label: 'Nettoomsättning',
            helpKey: 'revenue',
            helpText: 'Total försäljning exklusive moms',
            placeholder: '0',
            suffix: 'kr'
        },
        {
            id: 'expenses',
            label: 'Kostnader',
            helpKey: 'expenses',
            helpText: 'Alla avdragsgilla kostnader summerade',
            placeholder: '0',
            suffix: 'kr'
        }
    ]
};

/**
 * Get Revenue & Expenses step data
 * @returns {Object} Step configuration
 */
function getRevenueExpensesStepData() {
    return revenueExpensesStep;
}

/**
 * Validate Revenue & Expenses step
 * @param {Object} formData - Current form data
 * @returns {Object} Validation result { valid: boolean, errors: Object }
 */
function validateRevenueExpensesStep(formData) {
    const errors = {};
    
    // Revenue should be a positive number
    const revenue = parseNumber(formData.revenue);
    if (revenue < 0) {
        errors.revenue = 'Omsättning kan inte vara negativ';
    }
    
    // Expenses should be a positive number
    const expenses = parseNumber(formData.expenses);
    if (expenses < 0) {
        errors.expenses = 'Kostnader kan inte vara negativa';
    }
    
    return {
        valid: Object.keys(errors).length === 0,
        errors
    };
}


