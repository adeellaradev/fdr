<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\TimeZone;

class TimeZonesSeeder extends Seeder
{
    public function run(): void
    {
        $filePath = database_path('seeders/data/time_zones.csv');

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

                $code    = $data[0] ?? null;
                $name    = $data[1] ?? null;
                $format  = $data[2] ?? null;
                $sortId  = $data[3] ?? 0;
                $status  = $data[4] ?? 'active';

                if (empty($code) || empty($name)) {
                    $this->command->warn("Skipping invalid row $row: " . json_encode($data));
                    continue;
                }

                TimeZone::updateOrCreate(
                    ['code' => $code],
                    [
                        'name'    => $name,
                        'format'  => $format,
                        'sort_id' => $sortId,
                        'status'  => $status,
                    ]
                );
            }

            fclose($handle);
        }

        $this->command->info("Time zones seeded successfully!");
    }
}
