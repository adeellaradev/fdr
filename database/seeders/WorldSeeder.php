<?php

declare(strict_types=1);

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

final class WorldSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $data = $this->getCountries();

        DB::transaction(function () use ($data) {
            foreach ($data as $country) {
                // Insert country
                DB::table('countries')->updateOrInsert([
                    'id' => $country['id'],
                ],[
                    'name' => $country['name'],
                    'iso_code2' => $country['iso_code2'],
                    'iso_code3' => $country['iso_code3'],
                    'status' => $country['status'],
                    'created_at' => now(),
                    'updated_at' => now()
                ]);

                // Insert states
                foreach ($country['states'] as $state) {
                    DB::table('states')->updateOrInsert([
                        'id' => $state['id'],
                    ],[
                        'country_id' => $country['id'],
                        'name' => $state['name'],
                        'status' => $state['status'],
                        'created_at' => now(),
                        'updated_at' => now()
                    ]);

                    // Insert cities
                    foreach ($state['cities'] as $city) {
                        DB::table('cities')->updateOrInsert([
                            'state_id' => $state['id'],
                            'name' => $city['name'],
                        ],[
                            'status' => $city['status'],
                            'created_at' => now(),
                            'updated_at' => now()
                        ]);
                    }
                }
            }
        });
    }

    public function getCountries(): array
    {
        return [
            [
                "id" => 1,
                "name" => "Canada",
                "iso_code2" => "CA",
                "iso_code3" => "CAN",
                "status" => true,
                "states" => [
                    [
                        "id" => 101,
                        "name" => "Ontario",
                        "status" => true,
                        "cities" => [
                            ["id" => 10001, "name" => "Toronto", "status" => true],
                            ["id" => 10002, "name" => "Ottawa", "status" => true],
                        ],
                    ],
                    [
                        "id" => 102,
                        "name" => "Quebec",
                        "status" => true,
                        "cities" => [
                            ["id" => 10011, "name" => "Montreal", "status" => true],
                            ["id" => 10012, "name" => "Quebec City", "status" => true],
                        ],
                    ],
                ],
            ],
            [
                "id" => 2,
                "name" => "United States",
                "iso_code2" => "US",
                "iso_code3" => "USA",
                "status" => true,
                "states" => [
                    [
                        "id" => 201,
                        "name" => "California",
                        "status" => true,
                        "cities" => [
                            ["id" => 20001, "name" => "Los Angeles", "status" => true],
                            ["id" => 20002, "name" => "San Francisco", "status" => true],
                        ],
                    ],
                    [
                        "id" => 202,
                        "name" => "New York",
                        "status" => true,
                        "cities" => [
                            ["id" => 20011, "name" => "New York City", "status" => true],
                            ["id" => 20012, "name" => "Buffalo", "status" => true],
                        ],
                    ],
                ],
            ],
        ];
    }
}
