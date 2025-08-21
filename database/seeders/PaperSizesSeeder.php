<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\PaperSize;
use Carbon\Carbon;

class PaperSizesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = Carbon::now();
        $adminId = 1; // First user is Admin

        $paperSizes = [
            ['code' => 'A4',     'name' => 'A4',     'sort_id' => 1],
            ['code' => 'Letter', 'name' => 'Letter', 'sort_id' => 2],
        ];

        foreach ($paperSizes as $size) {
            PaperSize::updateOrCreate(
                ['code' => $size['code']], // Check by unique code
                [
                    'name'        => $size['name'],
                    'sort_id'     => $size['sort_id'],
//                    'status'      => 1,
                    'created_by'  => $adminId,
                    'updated_by'  => $adminId,
                    'created_at'  => $now,
                    'updated_at'  => $now,
                ]
            );
        }
    }
}
