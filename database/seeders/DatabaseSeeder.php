<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        $this->call([
            RoleSeeder::class,
            CountriesSeeder::class,
            StatesSeeder::class,
            CurrenciesSeeder::class,
            TimeZonesSeeder::class,
            LanguagesSeeder::class,
            UsersSeeder::class,
            HolidaysSeeder::class,
            PaperSizesSeeder::class,
            IndustrySectorsSeeder::class,
            UomTypesSeeder::class,
            ShippingCarriersSeeder::class,
            ShippingCarrierMethodsSeeder::class,

            //Fco3plSeeder::class,
            //PermissionSeeder::class,
            PermissionSeeder::class,
            // Fco3plSeeder::class,
            //WorldSeeder::class

        ]);
    }
}
