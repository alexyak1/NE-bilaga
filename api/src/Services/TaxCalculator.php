<?php

declare(strict_types=1);

namespace NeBilaga\Services;

/**
 * Immutable data transfer object for NE-bilaga tax calculation input
 * Based on Skatteverket NE form structure
 */
readonly class TaxData
{
    public function __construct(
        // Resultaträkning - Intäkter
        public float $R1 = 0.0,   // Momspliktiga intäkter
        public float $R2 = 0.0,   // Momsfria intäkter
        
        // Resultaträkning - Kostnader
        public float $R5 = 0.0,   // Varor, material och tjänster
        public float $R6 = 0.0,   // Övriga externa kostnader
        public float $R7 = 0.0,   // Anställd personal
        public float $R8 = 0.0,   // Räntekostnader m.m.
        public float $R10 = 0.0,  // Avskrivningar maskiner och inventarier
        
        // Skattemässiga justeringar
        public float $R13 = 0.0,  // Bokförda kostnader som inte ska dras av
        public float $R14 = 0.0,  // Bokförda intäkter som inte ska tas upp
        public float $R15 = 0.0,  // Intäkter som inte bokförts men ska tas upp
        public float $R16 = 0.0,  // Kostnader som inte bokförts men ska dras av
        
        // Avsättningar och avdrag
        public float $R34 = 0.0,  // Återföring av periodiseringsfond (max 30% av R21)
        public float $R38 = 0.0,  // Pensionssparavdrag
        
        // Egenavgifter från föregående år
        public float $R40 = 0.0,  // Debiterade egenavgifter föregående år
        public float $R41 = 0.0,  // Påförda egenavgifter föregående beskattningsår
        
        // Varulager (för lagerförändring)
        public float $inventoryStart = 0.0,  // Ingående lager
        public float $inventoryEnd = 0.0,    // Utgående lager
    ) {}
}

/**
 * Service for calculating Swedish sole trader (enskild firma) taxes
 * 
 * The NE-bilaga (NE appendix) is a tax form for sole traders in Sweden.
 * This calculator implements the full R1-R48 calculation flow.
 */
final class TaxCalculator
{
    /**
     * Egenavgifter rate for 2024
     * Components: Ålderspension 10.21% + Efterlevandepension 0.60% + 
     * Sjukförsäkring 3.64% + Föräldraförsäkring 2.60% + 
     * Arbetsskadeförsäkring 0.20% + Arbetsmarknadsavgift 2.64% + 
     * Allmän löneavgift 11.62% - Ålderspensionsavdrag 7.5% = ca 28.97%
     */
    private const EGENAVGIFTER_RATE = 0.2897;
    
    /**
     * Särskild löneskatt på pensionssparavdrag
     */
    private const SARSKILD_LONESKATT_RATE = 0.2426;
    
    /**
     * Max periodiseringsfond avsättning (30% av överskott)
     */
    private const MAX_PERIODISERINGSFOND_RATE = 0.30;

    /**
     * Calculate inventory adjustment (Förändring av lager)
     */
    public function calculateInventoryAdjustment(float $beginning, float $ending): float
    {
        return $ending - $beginning;
    }

    /**
     * Calculate full NE-bilaga result following Skatteverket form structure
     *
     * @param TaxData $data Input data for all NE fields
     * @return array Complete calculation result with all R-fields
     */
    public function calculateFullNEResult(TaxData $data): array
    {
        // ===== RESULTATRÄKNING (Income Statement) =====
        
        // Total intäkter (revenue)
        $totalIntakter = $data->R1 + $data->R2;
        
        // Lagerförändring (inventory change) - affects costs
        $inventoryAdjustment = $this->calculateInventoryAdjustment(
            $data->inventoryStart,
            $data->inventoryEnd
        );
        
        // Total kostnader (expenses)
        // Note: Inventory increase reduces COGS, inventory decrease increases COGS
        $totalKostnader = $data->R5 + $data->R6 + $data->R7 + $data->R8 + $data->R10;
        
        // R11: Bokfört resultat (Bookkeeping result)
        // Revenue - Costs + Inventory adjustment
        $R11 = $totalIntakter - $totalKostnader + $inventoryAdjustment;
        
        // ===== SKATTEMÄSSIGA JUSTERINGAR (Tax Adjustments) =====
        
        // R12: Bokfört resultat (carried from R11)
        $R12 = $R11;
        
        // R17: Sammanlagt resultat av verksamheten
        // R12 + R13 (non-deductible costs) - R14 (non-taxable income) 
        // + R15 (unbooked taxable income) - R16 (unbooked deductible costs)
        $R17 = $R12 + $data->R13 - $data->R14 + $data->R15 - $data->R16;
        
        // R21: Min andel av resultatet från verksamheten
        // (Simplified: assuming 100% ownership, no partnership)
        $R21 = $R17;
        
        // ===== AVDRAG OCH AVSÄTTNINGAR (Deductions) =====
        
        // R34: Periodiseringsfond återföring (max 30% of R21 if positive)
        $maxPeriodiseringsfond = $R21 > 0 ? $R21 * self::MAX_PERIODISERINGSFOND_RATE : 0;
        $R34 = min($data->R34, $maxPeriodiseringsfond);
        
        // R38: Pensionssparavdrag
        $R38 = $data->R38;
        
        // R39: Särskild löneskatt på pensionssparavdrag (24.26%)
        $R39 = $R38 * self::SARSKILD_LONESKATT_RATE;
        
        // R40: Debiterade egenavgifter föregående år (tillägg)
        $R40 = $data->R40;
        
        // R41: Påförda egenavgifter föregående beskattningsår (tillägg)
        $R41 = $data->R41;
        
        // R42: Överskott/Underskott före årets avdrag för egenavgifter
        // R21 - R34 (periodiseringsfond) - R38 (pension) + R39 (löneskatt) + R40 + R41
        $R42 = $R21 - $R34 - $R38 + $R39 + $R40 + $R41;
        
        // R43: Årets beräknade avdrag för egenavgifter och särskild löneskatt
        // Only calculated on positive result
        $R43 = $R42 > 0 ? $R42 * self::EGENAVGIFTER_RATE : 0;
        
        // ===== SLUTLIGT RESULTAT (Final Result) =====
        
        // Calculate final result after egenavgifter
        $finalResult = $R42 - $R43;
        
        // R47: Överskott (surplus - profit)
        $R47 = max(0.0, $finalResult);
        
        // R48: Underskott (deficit - loss)
        $R48 = max(0.0, -$finalResult);

        return [
            // Input echo
            'input' => [
                'R1' => $data->R1,
                'R2' => $data->R2,
                'R5' => $data->R5,
                'R6' => $data->R6,
                'R7' => $data->R7,
                'R8' => $data->R8,
                'R10' => $data->R10,
                'R13' => $data->R13,
                'R14' => $data->R14,
                'R15' => $data->R15,
                'R16' => $data->R16,
                'R34_input' => $data->R34,
                'R38' => $data->R38,
                'R40' => $data->R40,
                'R41' => $data->R41,
                'inventoryStart' => $data->inventoryStart,
                'inventoryEnd' => $data->inventoryEnd,
            ],
            
            // Calculated values
            'calculated' => [
                'totalIntakter' => $totalIntakter,
                'totalKostnader' => $totalKostnader,
                'inventoryAdjustment' => $inventoryAdjustment,
            ],
            
            // NE form fields
            'neFields' => [
                // Resultaträkning
                'R1' => $data->R1,
                'R2' => $data->R2,
                'R5' => $data->R5,
                'R6' => $data->R6,
                'R7' => $data->R7,
                'R8' => $data->R8,
                'R10' => $data->R10,
                'R11' => $R11,
                
                // Skattemässiga justeringar
                'R12' => $R12,
                'R13' => $data->R13,
                'R14' => $data->R14,
                'R15' => $data->R15,
                'R16' => $data->R16,
                'R17' => $R17,
                'R21' => $R21,
                
                // Avdrag och avsättningar
                'R34' => $R34,
                'R38' => $R38,
                'R39' => round($R39, 0),
                'R40' => $R40,
                'R41' => $R41,
                'R42' => round($R42, 0),
                'R43' => round($R43, 0),
                
                // Slutligt resultat
                'R47' => round($R47, 0),
                'R48' => round($R48, 0),
            ],
            
            // Summary for display
            'summary' => [
                'bokfortResultat' => $R11,
                'sammanlagtResultat' => $R17,
                'resultatEfterAvdrag' => $R42,
                'egenavgifter' => round($R43, 0),
                'overskott' => round($R47, 0),
                'underskott' => round($R48, 0),
                'isProfit' => $R47 > 0,
            ],
            
            // Tax rates used (for transparency)
            'rates' => [
                'egenavgifter' => self::EGENAVGIFTER_RATE,
                'sarskildLoneskatt' => self::SARSKILD_LONESKATT_RATE,
                'maxPeriodiseringsfond' => self::MAX_PERIODISERINGSFOND_RATE,
            ],
        ];
    }

    /**
     * Legacy method for backwards compatibility
     * @deprecated Use calculateFullNEResult instead
     */
    public function calculateTaxableProfit(TaxData $data, int $taxAdjustmentsNet = 0): array
    {
        $result = $this->calculateFullNEResult($data);
        
        return [
            'revenue' => $data->R1 + $data->R2,
            'expenses' => $data->R5 + $data->R6 + $data->R7 + $data->R8 + $data->R10,
            'inventoryStart' => $data->inventoryStart,
            'inventoryEnd' => $data->inventoryEnd,
            'inventoryAdjustment' => $result['calculated']['inventoryAdjustment'],
            'bokfortResult' => $result['neFields']['R11'],
            'skattemassigaJusteringsBelopp' => (float) $taxAdjustmentsNet,
            'overskott' => $result['neFields']['R47'],
            'underskott' => $result['neFields']['R48'],
            'neFields' => $result['neFields'],
        ];
    }

    /**
     * Format a number as Swedish currency
     */
    public function formatCurrency(float $value): string
    {
        $formatted = number_format($value, 0, ',', ' ');
        return "{$formatted} kr";
    }
}
