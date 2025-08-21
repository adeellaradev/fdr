<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Currency;
use App\Models\Country;

class CurrenciesSeeder extends Seeder
{
    public function run(): void
    {
        $filePath = database_path('seeders/data/currencies.csv');

        if (!file_exists($filePath)) {
            $this->command->error("CSV file not found at $filePath");
            return;
        }

        $row = 0;

        if (($handle = fopen($filePath, 'r')) !== false) {
            while (($data = fgetcsv($handle, 1000, ',')) !== false) {
                $row++;

                // Skip header row
                if ($row === 1) continue;

                $data = array_map('trim', $data);

                $code     = $data[0] ?? null;
                $num      = $data[1] ?? null;
                $e        = $data[2] ?? null;
                $name     = $data[3] ?? null;
                $location = $data[4] ?? null;
                $status   = $data[5] ?? 'active';

                if (empty($code) || empty($name)) {
                    $this->command->warn("Skipping invalid row $row: " . json_encode($data));
                    continue;
                }

                // Get country_id from location
                $countryId = null;
                if ($location) {
                    $country = Country::where('name', $location)->first();
                    $countryId = $country ? $country->id : null;
                }

                Currency::updateOrCreate(
                    ['code' => $code],
                    [
                        'name'       => $name,
                        'num'        => $num,
                        'e'          => $e,
                        'country_id' => $countryId,
                        'status'     => strtolower($status),
                    ]
                );
            }
            fclose($handle);
        }

        $this->command->info("Currencies seeded successfully!");
    }
}
