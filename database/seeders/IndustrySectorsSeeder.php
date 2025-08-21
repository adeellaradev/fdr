<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\IndustrySector;

class IndustrySectorsSeeder extends Seeder
{
    public function run(): void
    {
        $sectors = [
            'Apparel & Fashion',
            'Beauty & Cosmetics',
            'Consumer Electronics',
            'Food & Beverages',
            'Furniture & Home Decor',
            'Health & Fitness',
            'Jewelry',
            'Toys',
            'Other',
        ];

        foreach ($sectors as $index => $sector) {
            IndustrySector::create([
                'name' => $sector,
                'sort_id' => $index + 1,
                'status' => 'active',
                'created_by' => 1, // change if needed
                'updated_by' => 1, // change if needed
            ]);
        }
    }
}
