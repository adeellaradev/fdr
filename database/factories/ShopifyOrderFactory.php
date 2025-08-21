<?php
namespace Database\Factories;

use App\Models\ShopifyOrder;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class ShopifyOrderFactory extends Factory
{
    protected $model = ShopifyOrder::class;

    public function definition()
    {
        return [
            'user_id' => User::inRandomOrder()->first()->id,
            'order_id' => $this->faker->uuid,
            'shop_url' => $this->faker->domainName,
            'order_number' => $this->faker->unique()->numerify('ORD-#####'),
            'name' => $this->faker->name,
            'email' => $this->faker->email,
            'financial_status' => $this->faker->randomElement(['paid', 'pending']),
            'fulfillment_status' => $this->faker->randomElement(['fulfilled', 'unfulfilled']),
            'processing_status' => $this->faker->randomElement(['processed', 'not processed']),
            'currency' => 'USD',
            'total_price' => $this->faker->randomFloat(2, 10, 500),
            'subtotal_price' => $this->faker->randomFloat(2, 10, 500),
            'total_tax' => $this->faker->randomFloat(2, 1, 50),
            'total_discounts' => $this->faker->randomFloat(2, 0, 100),
            'total_line_items_price' => $this->faker->randomFloat(2, 100, 400),
            'line_items_count' => $this->faker->numberBetween(1, 10),
            'total_quantity' => $this->faker->numberBetween(1, 20),
            'total_weight' => $this->faker->randomFloat(2, 0.5, 10),
            'shipping_method' => $this->faker->word,
            'shipping_address' => $this->faker->address,
            'billing_address' => $this->faker->address,
            'tags' => $this->faker->word,
            'note' => $this->faker->sentence,
            'created_at_shopify' => now(),
            'updated_at_shopify' => now(),
            'raw_data' => json_encode(['data' => $this->faker->sentence]),
        ];
    }
}
