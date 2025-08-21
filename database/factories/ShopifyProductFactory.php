<?php
namespace Database\Factories;

use App\Models\ShopifyProduct;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class ShopifyProductFactory extends Factory
{
    protected $model = ShopifyProduct::class;

    public function definition()
    {
        return [
            'user_id' => User::inRandomOrder()->first()->id,
            'shop_url' => $this->faker->domainName,
            'product_id' => $this->faker->uuid,
            'title' => $this->faker->word,
            'description' => $this->faker->text,
            'vendor' => $this->faker->company,
            'product_type' => $this->faker->word,
            'handle' => $this->faker->slug,
            'status' => $this->faker->randomElement(['active', 'draft', 'archived']),
            'price' => $this->faker->randomFloat(2, 10, 500),
            'image_url' => $this->faker->imageUrl,
            'inventory_quantity' => $this->faker->numberBetween(1, 100),
            'tags' => $this->faker->word,
            'variants_count' => $this->faker->numberBetween(1, 5),
            'created_at_shopify' => now(),
            'updated_at_shopify' => now(),
            'raw_data' => json_encode(['data' => $this->faker->sentence]),
        ];
    }
}
