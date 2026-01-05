/**
 * Profit Summary Step Component
 * Breakdown showing: Revenue - Costs ± Inventory = Taxable profit
 */

/**
 * Profit Summary step configuration
 */
const profitSummaryStep = {
    id: 3,
    title: 'Resultatsammanställning',
    description: 'Här ser du hur ditt beskattningsbara resultat beräknas.'
};

/**
 * Get Profit Summary step data
 * @returns {Object} Step configuration
 */
function getProfitSummaryStepData() {
    return profitSummaryStep;
}

/**
 * Generate calculation breakdown for display
 * @param {Object} formData - Current form data
 * @returns {Array} Array of calculation rows
 */
function generateCalculationBreakdown(formData) {
    const revenue = parseNumber(formData.revenue);
    const expenses = parseNumber(formData.expenses);
    const inventoryStart = parseNumber(formData.inventoryStart);
    const inventoryEnd = parseNumber(formData.inventoryEnd);
    
    const grossProfit = revenue - expenses;
    const inventoryAdjustment = inventoryEnd - inventoryStart;
    const taxableProfit = grossProfit + inventoryAdjustment;
    
    const rows = [
        {
            label: 'Nettoomsättning',
            value: revenue,
            formatted: formatCurrency(revenue),
            type: 'positive'
        },
        {
            label: 'Kostnader',
            value: -expenses,
            formatted: `−${formatCurrency(expenses)}`,
            type: 'negative'
        },
        {
            label: 'Bruttovinst',
            value: grossProfit,
            formatted: formatCurrency(grossProfit),
            type: 'subtotal'
        }
    ];
    
    // Only add inventory row if there's a change
    if (inventoryAdjustment !== 0) {
        rows.push({
            label: 'Lagerförändring',
            value: inventoryAdjustment,
            formatted: (inventoryAdjustment >= 0 ? '+' : '−') + formatCurrency(Math.abs(inventoryAdjustment)),
            type: inventoryAdjustment >= 0 ? 'positive' : 'negative'
        });
    }
    
    rows.push({
        label: 'Beskattningsbart resultat',
        value: taxableProfit,
        formatted: formatCurrency(taxableProfit),
        type: 'total'
    });
    
    return rows;
}

/**
 * Get result interpretation message
 * @param {number} taxableProfit - The calculated taxable profit
 * @returns {Object} Interpretation with message and type
 */
function getResultInterpretation(taxableProfit) {
    if (taxableProfit >= 0) {
        return {
            type: 'success',
            title: 'Positivt resultat',
            message: 'Du har ett positivt resultat. Detta är beloppet som beskattas som inkomst av näringsverksamhet.'
        };
    }
    
    return {
        type: 'warning',
        title: 'Negativt resultat (underskott)',
        message: 'Du har ett negativt resultat (underskott). Detta kan ofta rullas framåt till nästa år.'
    };
}


