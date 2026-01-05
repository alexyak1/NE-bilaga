/**
 * Inventory Step Component
 * Beginning/ending inventory input with visual explanation
 */

/**
 * Inventory step configuration
 */
const inventoryStep = {
    id: 2,
    title: 'Varulager',
    description: 'Om du har varulager, ange värdet vid årets början och slut. Annars lämna fälten tomma.',
    fields: [
        {
            id: 'inventoryStart',
            label: 'Ingående lager (1 jan)',
            helpKey: 'inventoryStart',
            placeholder: '0',
            suffix: 'kr'
        },
        {
            id: 'inventoryEnd',
            label: 'Utgående lager (31 dec)',
            helpKey: 'inventoryEnd',
            placeholder: '0',
            suffix: 'kr'
        }
    ]
};

/**
 * Get Inventory step data
 * @returns {Object} Step configuration
 */
function getInventoryStepData() {
    return inventoryStep;
}

/**
 * Calculate inventory change description
 * @param {number} start - Starting inventory
 * @param {number} end - Ending inventory
 * @returns {Object} Description with text and type
 */
function getInventoryChangeDescription(start, end) {
    const change = end - start;
    
    if (change === 0) {
        return {
            text: 'Ingen förändring',
            type: 'neutral',
            impact: 'Ingen effekt på resultatet'
        };
    }
    
    if (change > 0) {
        return {
            text: `+${formatCurrency(change)}`,
            type: 'increase',
            impact: 'Ökar ditt beskattningsbara resultat'
        };
    }
    
    return {
        text: `−${formatCurrency(Math.abs(change))}`,
        type: 'decrease',
        impact: 'Minskar ditt beskattningsbara resultat'
    };
}

/**
 * Validate Inventory step
 * @param {Object} formData - Current form data
 * @returns {Object} Validation result { valid: boolean, errors: Object }
 */
function validateInventoryStep(formData) {
    const errors = {};
    
    const inventoryStart = parseNumber(formData.inventoryStart);
    const inventoryEnd = parseNumber(formData.inventoryEnd);
    
    if (inventoryStart < 0) {
        errors.inventoryStart = 'Lagervärde kan inte vara negativt';
    }
    
    if (inventoryEnd < 0) {
        errors.inventoryEnd = 'Lagervärde kan inte vara negativt';
    }
    
    return {
        valid: Object.keys(errors).length === 0,
        errors
    };
}


