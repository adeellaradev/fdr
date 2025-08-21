<?php
namespace Database\Seeders;

use App\Models\ShopifyStore;
use App\Models\User;
use Illuminate\Database\Seeder;

class ShopifyStoreSeeder extends Seeder
{
    public function run()
    {
        // Generate 5 Shopify stores for demo purposes
        ShopifyStore::factory()->count(5)->create();
    }
}
