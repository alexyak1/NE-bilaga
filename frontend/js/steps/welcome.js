/**
 * Welcome Step Component
 * Introduction and disclaimer before starting the wizard
 */

/**
 * Welcome step configuration
 */
const welcomeStep = {
    id: 0,
    title: 'Förbered din NE-bilaga',
    description: 'Denna guide hjälper dig som enskild näringsidkare att förbereda underlag för din NE-bilaga – steg för steg, lugnt och metodiskt.',
    disclaimer: 'Observera: Detta är ett hjälpverktyg för att förbereda och förstå dina siffror. Den ersätter inte professionell skatterådgivning.',
    buttonText: 'Börja förbereda'
};

/**
 * Get welcome step data
 * @returns {Object} Welcome step configuration
 */
function getWelcomeStepData() {
    return welcomeStep;
}


