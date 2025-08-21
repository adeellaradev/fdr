<?php
namespace Database\Seeders;

use App\Models\ShopifyOrder;
use App\Models\User;
use Illuminate\Database\Seeder;

class ShopifyOrderSeeder extends Seeder
{
    public function run()
    {
        // Generate 10 Shopify orders for demo purposes
        ShopifyOrder::factory()->count(10)->create();
    }
}
