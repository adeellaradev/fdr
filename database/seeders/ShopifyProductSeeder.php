<?php
namespace Database\Seeders;

use App\Models\ShopifyProduct;
use App\Models\User;
use Illuminate\Database\Seeder;

class ShopifyProductSeeder extends Seeder
{
    public function run()
    {
        // Generate 10 Shopify products for demo purposes
        ShopifyProduct::factory()->count(10)->create();
    }
}
