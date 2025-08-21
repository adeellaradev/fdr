<?php

namespace Database\Seeders;

use App\Models\City;
use App\Models\Company;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Faker\Factory as Faker;
use Spatie\Permission\Models\Role;

class Fco3plSeeder extends Seeder
{
    protected $faker;

    public function __construct()
    {
        $this->faker = Faker::create();
    }

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $role = Role::findByName('3pl');

        $data = [
            [
                'name' => 'Metro',
                'role' => $role->name,
                'user_name' => 'Test',
                'user_email' => 'test@mail.com',
            ],
            [
                'name' => 'KFC',
                'role' => $role->name,
                'user_name' => 'Test 2',
                'user_email' => 'test+2@mail.com',
            ],
        ];

        foreach ($data as $key => $item) {
            DB::transaction(function () use ($item, $key) {
                $company = Company::query()
                    ->create([
                        'name' => $item['name'],
                        'role' => $item['role'],
                        'brand' => 'Other',
                        'is_selected' => $key === 0,
                    ]);

                $user = $company->users()->create([
                    'name' => $item['user_name'],
                    'email' => $item['user_email'],
                    'password' => Hash::make('password'),
                ]);

                $roleName = Role::findByName($item['role']);

                $user->assignRole(config("roles.$roleName"));

                foreach (range(1, 3) as $i) {
                    $city = City::with('state.country')->inRandomOrder()->first();


                    if ($city && $city->state && $city->state->country) {
                        $company->locations()->create([
                            'name' => $this->faker->company . " Location {$i}",
                            'zip_code' => $this->faker->postcode,
                            'is_active' => true,
                            'city' => $city->name,
                            'state_id' => $city->state_id,
                            'country_id' => $city->state->country_id,
                        ]);
                    }
                }
            });
        }
    }
}
