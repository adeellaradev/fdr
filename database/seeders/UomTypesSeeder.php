<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\UomType;
use Carbon\Carbon;

class UomTypesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = Carbon::now();
        $adminId = 1; // First user is Admin

        $uomTypes = [
            ['code' => 'EA', 'name' => 'Each',    'description' => 'Single unit',    'sort_id' => 1],
            ['code' => 'PK', 'name' => 'Pack',    'description' => 'Pack of units', 'sort_id' => 2],
            ['code' => 'IN', 'name' => 'Inner',   'description' => 'Inner pack',    'sort_id' => 3],
            ['code' => 'CS', 'name' => 'Case',    'description' => 'Case of units', 'sort_id' => 4],
            ['code' => 'PL', 'name' => 'Pallet',  'description' => 'Pallet of units','sort_id' => 5],
        ];

        foreach ($uomTypes as $uom) {
            UomType::updateOrCreate(
                ['code' => $uom['code']], // Check for existing code
                [
                    'name'        => $uom['name'],
                    'description' => $uom['description'],
                    'sort_id'     => $uom['sort_id'],
                    'status'      => 'active',
                    'created_by'  => $adminId,
                    'updated_by'  => $adminId,
                    'created_at'  => $now,
                    'updated_at'  => $now,
                ]
            );
        }
    }
}
