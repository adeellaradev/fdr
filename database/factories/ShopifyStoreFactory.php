<?php
namespace Database\Factories;

use App\Models\ShopifyStore;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class ShopifyStoreFactory extends Factory
{
    protected $model = ShopifyStore::class;

    public function definition()
    {
        return [
            'user_id' => User::inRandomOrder()->first()->id,
            'shop_url' => $this->faker->domainName,
            'access_token' => $this->faker->sha256,
            'scopes' => 'read_orders, write_products',
        ];
    }
}
