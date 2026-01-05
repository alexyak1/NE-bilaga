<?php

declare(strict_types=1);

namespace NeBilaga\Controllers;

use NeBilaga\Services\TaxCalculator;
use NeBilaga\Services\TaxData;
use InvalidArgumentException;

/**
 * Controller for NE-bilaga tax calculation endpoints
 */
final class TaxController
{
    private TaxCalculator $calculator;

    public function __construct()
    {
        $this->calculator = new TaxCalculator();
    }

    /**
     * Health check endpoint
     * 
     * @return array{status: string, php_version: string, timestamp: string}
     */
    public function health(): array
    {
        return [
            'status' => 'ok',
            'php_version' => PHP_VERSION,
            'timestamp' => date('c')
        ];
    }

    /**
     * Calculate full NE-bilaga result from submitted data
     * Accepts all R-fields from the NE form
     * 
     * @return array{success: bool, data?: array, error?: string}
     */
    public function calculate(): array
    {
        try {
            // Get JSON input
            $input = file_get_contents('php://input');
            $data = json_decode($input, true, 512, JSON_THROW_ON_ERROR);

            // Create TaxData object with all fields (using defaults for missing fields)
            $taxData = new TaxData(
                // Resultaträkning - Intäkter
                R1: (float) ($data['R1'] ?? $data['revenue'] ?? 0),
                R2: (float) ($data['R2'] ?? 0),
                
                // Resultaträkning - Kostnader
                R5: (float) ($data['R5'] ?? 0),
                R6: (float) ($data['R6'] ?? $data['expenses'] ?? 0),
                R7: (float) ($data['R7'] ?? 0),
                R8: (float) ($data['R8'] ?? 0),
                R10: (float) ($data['R10'] ?? 0),
                
                // Skattemässiga justeringar
                R13: (float) ($data['R13'] ?? 0),
                R14: (float) ($data['R14'] ?? 0),
                R15: (float) ($data['R15'] ?? 0),
                R16: (float) ($data['R16'] ?? 0),
                
                // Avsättningar och avdrag
                R34: (float) ($data['R34'] ?? 0),
                R38: (float) ($data['R38'] ?? 0),
                
                // Egenavgifter från föregående år
                R40: (float) ($data['R40'] ?? 0),
                R41: (float) ($data['R41'] ?? 0),
                
                // Varulager
                inventoryStart: (float) ($data['inventoryStart'] ?? 0),
                inventoryEnd: (float) ($data['inventoryEnd'] ?? 0),
            );

            // Calculate full NE result
            $result = $this->calculator->calculateFullNEResult($taxData);

            return [
                'success' => true,
                'data' => $result
            ];

        } catch (InvalidArgumentException $e) {
            http_response_code(400);
            return [
                'success' => false,
                'error' => $e->getMessage()
            ];
        } catch (\JsonException $e) {
            http_response_code(400);
            return [
                'success' => false,
                'error' => 'Invalid JSON input'
            ];
        }
    }
}
