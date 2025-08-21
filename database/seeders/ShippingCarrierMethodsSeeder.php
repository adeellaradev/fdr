<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\ShippingCarrierMethod;
use App\Models\ShippingCarrier;

class ShippingCarrierMethodsSeeder extends Seeder
{
    public function run(): void
    {
        $filePath = database_path('seeders/data/shipping_carrier_methods.csv');

        if (!file_exists($filePath)) {
            $this->command->error("CSV file not found at $filePath");
            return;
        }

        $row = 0;
        if (($handle = fopen($filePath, 'r')) !== false) {
            while (($data = fgetcsv($handle, 1000, ',')) !== false) {
                $row++;

                // Skip header row
                if ($row === 1) {
                    continue;
                }

                // Trim values
                $data = array_map('trim', $data);

                $carrierCode         = $data[0] ?? null; // carrier_code
                $serviceCode         = $data[1] ?? null; // service_code
                $serviceDescription  = $data[2] ?? null; // service_description
                $ref1                = $data[3] ?? null;
                $ref2                = $data[4] ?? null;
                $ref3                = $data[5] ?? null;
                $status              = $data[6] ?? 'active';

                // Find carrier by code
                $carrier = ShippingCarrier::where('code', $carrierCode)->first();

                if (!$carrier) {
                    $this->command->warn("Skipping row $row: Carrier with code '$carrierCode' not found.");
                    continue;
                }

                // Skip invalid rows
                if (empty($serviceCode) || empty($serviceDescription)) {
                    $this->command->warn("Skipping invalid row $row: " . json_encode($data));
                    continue;
                }

                ShippingCarrierMethod::updateOrCreate(
                    ['shipping_carrier_id' => $carrier->id, 'code' => $serviceCode],
                    [
                        'description'   => $serviceDescription,
                        'ref1'          => $ref1,
                        'ref2'          => $ref2,
                        'ref3'          => $ref3,
                        'sort_id'       => $row - 1,
                        'status'        => strtolower($status),
                        'created_by'    => 1,
                        'updated_by'    => 1,
                    ]
                );
            }

            fclose($handle);
        }

        $this->command->info("Shipping carrier methods seeded successfully!");
    }
}
