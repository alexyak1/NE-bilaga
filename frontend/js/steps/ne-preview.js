/**
 * NE Preview Step Component
 * Table showing where numbers go on the NE-bilaga form
 * 
 * Swedish NE-bilaga structure:
 * - R1: Momspliktig försäljning (VAT-taxable revenue)
 * - R2: Momsfri försäljning (VAT-exempt revenue)
 * - R6: Förändring av lager (inventory change)
 * - R11: Bokfört resultat (bookkeeping result)
 * - R47: Överskott (surplus - taxable profit)
 * - R48: Underskott (deficit - loss to carry forward)
 */

/**
 * NE Preview step configuration
 */
const nePreviewStep = {
    id: 4,
    title: 'NE-bilaga Förhandsvisning',
    description: 'Så här skulle dina uppgifter placeras på NE-bilagan. Spara dessa siffror för din deklaration.'
};

/**
 * Get NE Preview step data
 * @returns {Object} Step configuration
 */
function getNePreviewStepData() {
    return nePreviewStep;
}

/**
 * NE-bilaga field definitions
 * Maps calculation results to actual NE form fields
 */
const neFieldDefinitions = {
    R1: {
        code: 'R1',
        label: 'Momspliktig försäljning',
        description: 'Försäljning med moms (25%, 12%, 6%)',
        section: 'Resultaträkning'
    },
    R2: {
        code: 'R2',
        label: 'Momsfri försäljning',
        description: 'Försäljning utan moms',
        section: 'Resultaträkning'
    },
    R6: {
        code: 'R6',
        label: 'Förändring av lager',
        description: 'Skillnad mellan utgående och ingående lager',
        section: 'Resultaträkning'
    },
    R11: {
        code: 'R11',
        label: 'Bokfört resultat',
        description: 'Resultat före skattemässiga justeringar',
        section: 'Resultaträkning'
    },
    R47: {
        code: 'R47',
        label: 'Överskott',
        description: 'Beskattningsbart överskott av näringsverksamhet',
        section: 'Skattemässigt resultat'
    },
    R48: {
        code: 'R48',
        label: 'Underskott',
        description: 'Underskott att rulla framåt till nästa år',
        section: 'Skattemässigt resultat'
    }
};

/**
 * Get NE field definition
 * @param {string} code - Field code (e.g., 'R1')
 * @returns {Object} Field definition
 */
function getNeFieldDefinition(code) {
    return neFieldDefinitions[code] || null;
}

/**
 * Generate NE form preview data
 * @param {Object} formData - Current form data
 * @returns {Array} Array of NE field data for display
 */
function generateNePreviewData(formData) {
    const result = calculateTaxableProfitLocal(formData);
    const fields = [];
    
    // R1 - Revenue (assuming all is VAT-taxable for simplicity)
    fields.push({
        ...neFieldDefinitions.R1,
        value: result.revenue,
        formatted: formatCurrency(result.revenue)
    });
    
    // R6 - Inventory change (only if there's a change)
    if (result.inventoryAdjustment !== 0) {
        fields.push({
            ...neFieldDefinitions.R6,
            value: result.inventoryAdjustment,
            formatted: formatCurrency(result.inventoryAdjustment)
        });
    }
    
    // R11 - Bokfört resultat
    fields.push({
        ...neFieldDefinitions.R11,
        value: result.bokfortResult,
        formatted: formatCurrency(result.bokfortResult)
    });
    
    // R47 or R48 - Överskott or Underskott
    if (result.overskott > 0) {
        fields.push({
            ...neFieldDefinitions.R47,
            value: result.overskott,
            formatted: formatCurrency(result.overskott),
            highlight: true
        });
    } else if (result.underskott > 0) {
        fields.push({
            ...neFieldDefinitions.R48,
            value: result.underskott,
            formatted: formatCurrency(result.underskott),
            highlight: true,
            isDeficit: true
        });
    }
    
    return fields;
}

/**
 * Local calculation matching the updated PHP logic
 * @param {Object} formData - Current form data
 * @returns {Object} Calculation result
 */
function calculateTaxableProfitLocal(formData) {
    const revenue = parseNumber(formData.revenue);
    const expenses = parseNumber(formData.expenses);
    const inventoryStart = parseNumber(formData.inventoryStart);
    const inventoryEnd = parseNumber(formData.inventoryEnd);
    
    const inventoryAdjustment = inventoryEnd - inventoryStart;
    const bokfortResult = (revenue - expenses) + inventoryAdjustment;
    
    // No tax adjustments in the frontend for now
    const afterTaxAdjustments = bokfortResult;
    
    const overskott = Math.max(0, afterTaxAdjustments);
    const underskott = Math.max(0, -afterTaxAdjustments);
    
    return {
        revenue,
        expenses,
        inventoryStart,
        inventoryEnd,
        inventoryAdjustment,
        bokfortResult,
        overskott,
        underskott
    };
}

/**
 * Generate summary for final step
 * @param {Object} formData - Current form data
 * @returns {Object} Summary data
 */
function generateFinalSummary(formData) {
    const result = calculateTaxableProfitLocal(formData);
    
    const isProfit = result.overskott > 0;
    const finalAmount = isProfit ? result.overskott : result.underskott;
    
    return {
        bokfortResult: result.bokfortResult,
        overskott: result.overskott,
        underskott: result.underskott,
        formattedResult: formatCurrency(finalAmount),
        isProfit,
        message: isProfit
            ? 'Du har nu en översikt över dina NE-bilaga-uppgifter. Använd dessa siffror när du fyller i din deklaration hos Skatteverket.'
            : 'Du har ett underskott som kan rullas framåt till nästa år. Kontakta en skatterådgivare för mer information.'
    };
}
