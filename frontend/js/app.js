/**
 * NE-bilaga Tax Wizard - Main Application
 * Full implementation following Skatteverket NE form structure
 */

/**
 * Main wizard application component
 */
function wizardApp() {
    return {
        // Current step (0 = welcome, 1-7 = wizard steps)
        currentStep: 0,
        
        // Step configuration matching NE form sections
        steps: [
            { id: 1, label: 'Intäkter', key: 'revenue' },
            { id: 2, label: 'Kostnader', key: 'expenses' },
            { id: 3, label: 'Avskrivningar', key: 'depreciation' },
            { id: 4, label: 'Bokfört resultat', key: 'bokfort' },
            { id: 5, label: 'Justeringar', key: 'adjustments' },
            { id: 6, label: 'Avdrag', key: 'deductions' },
            { id: 7, label: 'Resultat', key: 'result' }
        ],
        
        // Form data matching NE form fields
        formData: {
            // Intäkter (R1-R2)
            R1: '',  // Momspliktiga intäkter
            R2: '',  // Momsfria intäkter
            
            // Kostnader (R5-R8)
            R5: '',  // Varor, material och tjänster
            R6: '',  // Övriga externa kostnader
            R7: '',  // Anställd personal
            R8: '',  // Räntekostnader
            
            // Avskrivningar (R10)
            R10: '', // Avskrivningar
            
            // Varulager
            inventoryStart: '',
            inventoryEnd: '',
            
            // Skattemässiga justeringar (R13-R16)
            R13: '', // Ej avdragsgilla kostnader
            R14: '', // Ej skattepliktiga intäkter
            R15: '', // Ej bokförda skattepliktiga intäkter
            R16: '', // Ej bokförda avdragsgilla kostnader
            
            // Avdrag (R34, R38)
            R34: '', // Periodiseringsfond
            R38: '', // Pensionssparavdrag
            
            // Egenavgifter föregående år (R40-R41)
            R40: '', // Debiterade egenavgifter
            R41: '', // Påförda egenavgifter
        },
        
        // Help modal state
        helpVisible: false,
        helpContent: {
            title: '',
            description: ''
        },
        
        // API response data
        apiResult: null,
        isLoading: false,
        error: null,
        
        /**
         * Navigate to next step
         */
        nextStep() {
            if (this.currentStep < 7) {
                this.currentStep++;
            }
        },
        
        /**
         * Navigate to previous step
         */
        prevStep() {
            if (this.currentStep > 0) {
                this.currentStep--;
            }
        },
        
        /**
         * Go to a specific step
         */
        goToStep(step) {
            if (step >= 0 && step <= 7) {
                this.currentStep = step;
            }
        },
        
        /**
         * Start over from the beginning
         */
        startOver() {
            this.currentStep = 0;
            this.formData = {
                R1: '', R2: '', R5: '', R6: '', R7: '', R8: '', R10: '',
                inventoryStart: '', inventoryEnd: '',
                R13: '', R14: '', R15: '', R16: '',
                R34: '', R38: '', R40: '', R41: ''
            };
            this.apiResult = null;
            this.error = null;
        },
        
        /**
         * Format input value as user types
         */
        formatInput(event, field) {
            const value = event.target.value;
            const formatted = formatInputValue(value);
            this.formData[field] = formatted;
            event.target.value = formatted;
        },
        
        /**
         * Parse a string number
         */
        parseNumber(value) {
            return parseNumber(value);
        },
        
        /**
         * Format value as currency
         */
        formatCurrency(value) {
            return formatCurrency(value);
        },
        
        // ===== CALCULATIONS =====
        
        /**
         * Get total intäkter (R1 + R2)
         */
        getTotalIntakter() {
            return this.parseNumber(this.formData.R1) + this.parseNumber(this.formData.R2);
        },
        
        /**
         * Get total kostnader (R5 + R6 + R7 + R8)
         */
        getTotalKostnader() {
            return this.parseNumber(this.formData.R5) + 
                   this.parseNumber(this.formData.R6) + 
                   this.parseNumber(this.formData.R7) + 
                   this.parseNumber(this.formData.R8);
        },
        
        /**
         * Get inventory adjustment
         */
        getInventoryAdjustment() {
            const start = this.parseNumber(this.formData.inventoryStart);
            const end = this.parseNumber(this.formData.inventoryEnd);
            return end - start;
        },
        
        /**
         * Calculate R11: Bokfört resultat
         */
        getR11() {
            const intakter = this.getTotalIntakter();
            const kostnader = this.getTotalKostnader();
            const avskrivningar = this.parseNumber(this.formData.R10);
            const lagerforandring = this.getInventoryAdjustment();
            return intakter - kostnader - avskrivningar + lagerforandring;
        },
        
        /**
         * Calculate R17: Sammanlagt resultat
         */
        getR17() {
            const R11 = this.getR11();
            const R13 = this.parseNumber(this.formData.R13);
            const R14 = this.parseNumber(this.formData.R14);
            const R15 = this.parseNumber(this.formData.R15);
            const R16 = this.parseNumber(this.formData.R16);
            return R11 + R13 - R14 + R15 - R16;
        },
        
        /**
         * Calculate R21: Min andel av resultatet (= R17 for sole trader)
         */
        getR21() {
            return this.getR17();
        },
        
        /**
         * Calculate R39: Särskild löneskatt (24.26% of R38)
         */
        getR39() {
            return Math.round(this.parseNumber(this.formData.R38) * 0.2426);
        },
        
        /**
         * Calculate R42: Resultat före egenavgifter
         */
        getR42() {
            const R21 = this.getR21();
            const R34 = this.parseNumber(this.formData.R34);
            const R38 = this.parseNumber(this.formData.R38);
            const R39 = this.getR39();
            const R40 = this.parseNumber(this.formData.R40);
            const R41 = this.parseNumber(this.formData.R41);
            return R21 - R34 - R38 + R39 + R40 + R41;
        },
        
        /**
         * Calculate R43: Årets beräknade egenavgifter (28.97%)
         */
        getR43() {
            const R42 = this.getR42();
            return R42 > 0 ? Math.round(R42 * 0.2897) : 0;
        },
        
        /**
         * Calculate R47: Överskott
         */
        getR47() {
            const result = this.getR42() - this.getR43();
            return Math.max(0, Math.round(result));
        },
        
        /**
         * Calculate R48: Underskott
         */
        getR48() {
            const result = this.getR42() - this.getR43();
            return Math.max(0, Math.round(-result));
        },
        
        /**
         * Format inventory change for display
         */
        formatInventoryChange() {
            const adjustment = this.getInventoryAdjustment();
            if (adjustment === 0) {
                return '±0 kr';
            }
            const sign = adjustment > 0 ? '+' : '−';
            return `${sign}${formatCurrency(Math.abs(adjustment))}`;
        },
        
        /**
         * Show help modal
         */
        showHelp(field) {
            const content = getHelpContent(field);
            this.helpContent = content;
            this.helpVisible = true;
        },
        
        /**
         * Hide help modal
         */
        hideHelp() {
            this.helpVisible = false;
        },
        
        /**
         * Calculate via API and show preview
         */
        async calculateAndPreview() {
            this.isLoading = true;
            this.error = null;
            
            try {
                const response = await fetch('/api/calculate', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        R1: this.parseNumber(this.formData.R1),
                        R2: this.parseNumber(this.formData.R2),
                        R5: this.parseNumber(this.formData.R5),
                        R6: this.parseNumber(this.formData.R6),
                        R7: this.parseNumber(this.formData.R7),
                        R8: this.parseNumber(this.formData.R8),
                        R10: this.parseNumber(this.formData.R10),
                        R13: this.parseNumber(this.formData.R13),
                        R14: this.parseNumber(this.formData.R14),
                        R15: this.parseNumber(this.formData.R15),
                        R16: this.parseNumber(this.formData.R16),
                        R34: this.parseNumber(this.formData.R34),
                        R38: this.parseNumber(this.formData.R38),
                        R40: this.parseNumber(this.formData.R40),
                        R41: this.parseNumber(this.formData.R41),
                        inventoryStart: this.parseNumber(this.formData.inventoryStart),
                        inventoryEnd: this.parseNumber(this.formData.inventoryEnd)
                    })
                });
                
                const result = await response.json();
                
                if (result.success) {
                    this.apiResult = result.data;
                    this.nextStep();
                } else {
                    this.error = result.error || 'Ett fel uppstod vid beräkningen';
                    this.nextStep();
                }
            } catch (err) {
                console.error('API Error:', err);
                this.error = 'Kunde inte ansluta till servern. Visar lokalt beräknade värden.';
                this.nextStep();
            } finally {
                this.isLoading = false;
            }
        }
    };
}

// Register the component when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('NE-bilaga Tax Wizard initialized');
});
