<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Holiday;
use Illuminate\Support\Facades\File;
use Carbon\Carbon;

class HolidaysSeeder extends Seeder
{
    public function run(): void
    {
        $filePath = database_path('seeders/data/holidays.csv');

        if (!File::exists($filePath)) {
            $this->command->error("CSV file not found at $filePath");
            return;
        }

        $row = 0;            // counts all rows including header
        $sortCounter = 1;    // sequence for sort_id

        if (($handle = fopen($filePath, 'r')) !== false) {
            while (($data = fgetcsv($handle, 1000, ',')) !== false) {
                $row++;

                // Skip header row
                if ($row === 1) continue;

                $data = array_map('trim', $data);

                // Map CSV columns
                $name        = $data[0] ?? null;
                $date        = $this->formatDate($data[1] ?? null);
                $nextReopen  = $this->formatDate($data[2] ?? null);
                $sendAlert   = isset($data[3]) ? filter_var($data[3], FILTER_VALIDATE_BOOLEAN) : false;
                $status      = isset($data[4]) ? strtolower($data[4]) : 'active';

                if (empty($name) || empty($date)) {
                    $this->command->warn("Skipping invalid row $row: " . json_encode($data));
                    continue;
                }

                Holiday::updateOrCreate(
                    ['date' => $date], // unique key
                    [
                        'name'         => $name,
                        'next_reopen'  => $nextReopen,
                        'send_alert'   => $sendAlert,
                        'sort_id'      => $sortCounter++, // auto-increment sequence
                        'status'       => $status,
                        'created_by'   => 1,
                        'updated_by'   => 1,
                    ]
                );
            }
            fclose($handle);
        }

        $this->command->info("Holidays seeded successfully!");
    }

    /**
     * Format date strings into Y-m-d.
     * Returns null if invalid.
     */
    private function formatDate(?string $value): ?string
    {
        if (empty($value)) return null;

        try {
            return Carbon::parse($value)->format('Y-m-d');
        } catch (\Exception $e) {
            return null;
        }
    }
}
