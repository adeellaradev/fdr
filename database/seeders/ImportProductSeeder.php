<?php

namespace Database\Seeders;

use App\Models\Company;
use App\Models\Country;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ImportProductSeeder extends Seeder
{
    public ?\Faker\Generator $faker = null;

    public function __construct()
    {
        $this->faker = \Faker\Factory::create();
    }

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Product::query()->truncate();

        foreach (range(1, 100) as $index) {
            Product::query()
                ->create([
                    'code' => $this->faker->unique()->ean8(),
                    'brand_id' => Company::inRandomOrder()->first()?->id,
                    'description' => $this->faker->title,
                    'description_customs' => $this->faker->title,
                    'hs_code' => $this->faker->postcode,
                    'whs_ins_value' => $this->faker->numberBetween(100, 1000),
                    'ship_ins_value' => $this->faker->numberBetween(100, 1000),
                    'low_inv_alert' => $this->faker->numberBetween(100, 1000),
                    'country_id' => Country::inRandomOrder()->first()?->id,
                    'velocity' => 'vel ' . $index,
                    'oversize_sku' => $this->faker->randomNumber(),
                    'heavy_sku' => $this->faker->randomNumber(),
                    'ref1' => $this->faker->text(),
                    'ref2' => $this->faker->text(),
                    'ref3' => $this->faker->text(),
                    'ref4' => $this->faker->text(),
                    'ref5' => $this->faker->text(),
                    'comments' => $this->faker->sentence(),
                    'status' => $this->faker->randomElement(['active', 'inactive']),
                    'reason_on_hold' => $this->faker->randomLetter(),
                    'error_fields' => $this->faker->text,
                ]);
        }
    }
}
