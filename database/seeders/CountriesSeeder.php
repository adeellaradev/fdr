<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Country;

class CountriesSeeder extends Seeder
{
    public function run(): void
    {
        $filePath = database_path('seeders/data/countries.csv');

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

                $name = $data[0] ?? null;
                $iso2 = $data[1] ?? null;
                $iso3 = $data[2] ?? null;
                $zone = $data[3] ?? '';

                // Skip rows with missing ISO2 or Name
                if (empty($name) || empty($iso2)) {
                    $this->command->warn("Skipping invalid row $row: " . json_encode($data));
                    continue;
                }

                Country::updateOrCreate(
                    ['iso_code2' => $iso2],
                    [
                        'name' => $name,
                        'iso_code2' => $iso2,
                        'iso_code3' => $iso3,
                        'zone' => $zone,
                        'sort_id' => $row - 1, // minus header
                        'status' => 'active',
                    ]
                );
            }

            fclose($handle);
        }

        $this->command->info("Countries seeded successfully!");
    }
}
