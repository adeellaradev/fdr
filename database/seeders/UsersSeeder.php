<?php

namespace Database\Seeders;

use App\Models\Company;
use App\Models\ShopifyStore;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class UsersSeeder extends Seeder
{
    public function run(): void
	{
	    $now = now();
	    $adminId = 1;

	    // Insert users
	    $users = [
	        [
	            'first_name' => 'Admin',
	            'last_name' => '3LINX',
	            'email' => 'admin@3linx.com',
	        ],
	        [
	            'first_name' => 'Kashif',
	            'last_name' => 'Raza',
	            'email' => 'kashif.raza@3linx.com',
	        ],
	        [
	            'first_name' => 'Sarah',
	            'last_name' => 'Nadine',
	            'email' => 'sarah.nadine@3linx.com',
	        ],
	        [
	            'first_name' => 'Adeel',
	            'last_name' => 'Shahzad',
	            'email' => 'adeel.shahzad@3linx.com',
	        ],
	    ];

	    foreach ($users as $user) {
	        $newUser = \App\Models\User::updateOrCreate(
	            ['email' => $user['email']],
	            [
	                'first_name' => $user['first_name'],
	                'last_name' => $user['last_name'],
	                'password' => \Illuminate\Support\Facades\Hash::make('3linxFDRIO!!123'),
	                'created_at' => $now,
	                'updated_at' => $now,
	                'created_by' => $adminId,
	                'updated_by' => $adminId,
//	                'status' => 1,
	            ]
	        );

	        // Set sort_id to the same as id (after insert)
	        $newUser->sort_id = $newUser->id;
	        $newUser->save();

            $newUser->assignRole(User::ROLE_SUPER_ADMIN);
	    }


        $companyUser = USer::query()->firstWhere('email', 'adeel.shahzad@3linx.com');

        if ($companyUser) {
           $company = $companyUser->companies()->create([
                'name' => '3linx',
                'role' => 'brand',
                'brand' => 'Other',
                'is_selected' => true,
            ]);

            ShopifyStore::query()->create([
                'company_id' => $company->id,
                'shop_url' => 'adeelstores1.myshopify.com',
                'access_token' => 'shpua_c62ea281aa5e2604281fe23806e2bfcd',
                'scopes' => config('shopify.scopes'),
                'is_active' => true
            ]);
        }
	}
}


/*namespace Database\Seeders;

use App\Models\ShopifyStore;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{

    public function run(): void
    {

        $user = User::create([
            'name' => 'Adeel Shahzad',
            'email' => 'adeellaradev@gmail.com',
            'password' => Hash::make('password'),
            'email_verified_at' => now(),
            'status' => true,
        ]);

        $user->assignRole(User::ROLE_SUPER_ADMIN);

        $company = $user->companies()->create([
            'name' => 'Test',
            'role' => 'Brand',
            'brand' => 'Other',
            'is_selected' => true,
        ]);

        ShopifyStore::create([
            'shop_url' => 'adeelstores1.myshopify.com',
            'access_token' => 'shpua_6db8023fd1791183842bd9c0e9eff2f8',
            'company_id' => $company->id,
            'scopes' => "read_products,write_products,read_orders,write_orders,read_customers,write_customers,read_draft_orders,write_draft_orders,read_inventory,write_inventory,read_customers,write_customers"
        ]);
    }
}
*/
