<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Country;
use App\Models\State;

class StatesSeeder extends Seeder
{
    public function run(): void
    {
        $filePath = database_path('seeders/data/states.csv');

        if (!file_exists($filePath)) {
            $this->command->error("CSV file not found at $filePath");
            return;
        }

        $row = 0;

        if (($handle = fopen($filePath, 'r')) !== false) {
            while (($data = fgetcsv($handle, 1000, ',')) !== false) {
                $row++;

                // Skip header
                if ($row === 1) continue;

                $data = array_map('trim', $data);

                $countryName = $data[0] ?? null;
                $stateCode   = $data[1] ?? null;
                $stateName   = $data[2] ?? null;

                if (empty($countryName) || empty($stateName)) {
                    $this->command->warn("Skipping invalid row $row: " . json_encode($data));
                    continue;
                }

                // Get country_id from country_name
                $country = Country::where('name', $countryName)->first();
                if (!$country) {
                    $this->command->warn("Country not found for row $row: $countryName");
                    continue;
                }

                // Use Eloquent to insert/update state
                State::updateOrCreate(
                    [
                        'country_id' => $country->id,
                        'code'       => $stateCode
                    ],
                    [
                        'name'   => $stateName,
                        'status' => 'active'
                    ]
                );
            }

            fclose($handle);
        }

        $this->command->info("States seeded successfully!");
    }
}
