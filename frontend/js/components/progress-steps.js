/**
 * Progress Steps Component
 * Visual step indicator showing current progress through the wizard
 */

/**
 * Get step configuration
 * @returns {Array} Array of step objects with labels
 */
function getStepConfig() {
    return [
        { id: 1, label: 'Intäkter', key: 'revenue' },
        { id: 2, label: 'Varulager', key: 'inventory' },
        { id: 3, label: 'Resultat', key: 'summary' },
        { id: 4, label: 'NE-bilaga', key: 'preview' }
    ];
}

/**
 * Check if a step is accessible (completed or current)
 * @param {number} stepIndex - The step index (1-based)
 * @param {number} currentStep - The current active step
 * @returns {boolean} Whether the step can be accessed
 */
function isStepAccessible(stepIndex, currentStep) {
    return stepIndex <= currentStep;
}

/**
 * Get step status for styling
 * @param {number} stepIndex - The step index (1-based)
 * @param {number} currentStep - The current active step
 * @returns {string} Status: 'completed', 'active', or 'pending'
 */
function getStepStatus(stepIndex, currentStep) {
    if (stepIndex < currentStep) {
        return 'completed';
    }
    if (stepIndex === currentStep) {
        return 'active';
    }
    return 'pending';
}


