/**
 * Tax calculation utilities for NE-bilaga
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
 * Calculate inventory adjustment (Förändring av lager)
 * If ending > starting: positive (adds to profit)
 * If ending < starting: negative (reduces profit)
 * 
 * @param {number} beginning - Starting inventory value (ingående lager)
 * @param {number} ending - Ending inventory value (utgående lager)
 * @returns {number} The inventory adjustment amount
 */
function calculateInventoryAdjustment(beginning, ending) {
    return ending - beginning;
}

/**
 * Calculate bokfört resultat (bookkeeping result) - R11
 * Formula: Revenue - Expenses + Inventory Adjustment
 * 
 * @param {Object} data - Tax calculation input
 * @param {number} data.revenue - Total revenue (nettoomsättning)
 * @param {number} data.expenses - Total expenses (kostnader)
 * @param {number} data.inventoryStart - Starting inventory (ingående lager)
 * @param {number} data.inventoryEnd - Ending inventory (utgående lager)
 * @returns {Object} Calculation results following Swedish NE structure
 */
function calculateTaxableProfit(data) {
    const revenue = parseNumber(data.revenue);
    const expenses = parseNumber(data.expenses);
    const inventoryStart = parseNumber(data.inventoryStart);
    const inventoryEnd = parseNumber(data.inventoryEnd);
    
    const inventoryAdjustment = calculateInventoryAdjustment(inventoryStart, inventoryEnd);
    
    // Bokfört resultat (R11): bookkeeping result before tax adjustments
    const bokfortResult = (revenue - expenses) + inventoryAdjustment;
    
    // For simplicity, we assume no additional tax adjustments
    // In practice, R47/R48 come after skattemässiga justeringar (R12-R46)
    const afterTaxAdjustments = bokfortResult;
    
    // Överskott (R47) or Underskott (R48)
    const overskott = Math.max(0, afterTaxAdjustments);
    const underskott = Math.max(0, -afterTaxAdjustments);
    
    return {
        revenue,
        expenses,
        inventoryStart,
        inventoryEnd,
        inventoryAdjustment,
        
        // R11: Bokfört resultat
        bokfortResult,
        
        // R47: Överskott (surplus)
        overskott,
        
        // R48: Underskott (deficit)
        underskott,
        
        // Legacy field for backwards compatibility
        taxableProfit: bokfortResult,
        grossProfit: revenue - expenses,
        
        // NE-bilaga field mappings
        neFields: {
            R1: revenue,              // Momspliktig försäljning
            R2: 0,                    // Momsfri försäljning (not used in this simple version)
            R6: inventoryAdjustment,  // Förändring av lager
            R11: bokfortResult,       // Bokfört resultat
            R47: overskott,           // Överskott av näringsverksamhet
            R48: underskott,          // Underskott av näringsverksamhet
        }
    };
}
