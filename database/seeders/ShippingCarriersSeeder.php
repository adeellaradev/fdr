<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\ShippingCarrier;

class ShippingCarriersSeeder extends Seeder
{
    public function run(): void
    {
        $filePath = database_path('seeders/data/shipping_carriers.csv');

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

                // Trim all values
                $data = array_map('trim', $data);

                $code         = $data[0] ?? null;
                $name         = $data[1] ?? null;
                $is_inbound   = strtoupper($data[2] ?? 'N') === 'Y' ? 1 : 0;
                $is_return    = strtoupper($data[3] ?? 'N') === 'Y' ? 1 : 0;
                $carrier_type = $data[4] ?? null;
                $logo         = $data[5] ?? null;
                $status       = $data[6] ?? 'active';
                $tracking_url = $data[7] ?? null;

                // Skip invalid rows (must have name at least)
                if (empty($name)) {
                    $this->command->warn("Skipping invalid row $row: " . json_encode($data));
                    continue;
                }

                ShippingCarrier::updateOrCreate(
                    ['code' => $code],
                    [
                        'name'         => $name,
                        'is_inbound'   => $is_inbound,
                        'is_return'    => $is_return,
                        'carrier_type' => $carrier_type,
                        'logo'         => $logo,
                        'tracking_url' => $tracking_url,
                        'sort_id'      => $row - 1, // minus header row
                        'status'       => strtolower($status),
                        'created_by'   => 1, // system/admin user ID
                        'updated_by'   => 1, // same as created_by
                    ]
                );
            }

            fclose($handle);
        }

        $this->command->info("Shipping carriers seeded successfully!");
    }
}
