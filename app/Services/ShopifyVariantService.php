<?php

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Http;
use App\Models\ShopifyProduct;

class ShopifyVariantService
{
    public function __construct(
        private readonly ShopifyStoreContextService $storeContextService
    )
    {
    }

    protected ?array $storeUrls = null;

    /**
     * Get all variants for a product
     */
    public function getProductVariants($productId)
    {
        $store = $this->storeContextService->findStoreByProduct($productId);

        try {
            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->get("https://{$store->shop_url}/admin/api/2024-04/products/{$productId}/variants.json");

            if ($response->failed()) {
                throw new \Exception('Failed to fetch variants from Shopify: ' . $response->body());
            }

            return $response->json()['variants'] ?? [];

        } catch (\Exception $e) {
            throw new \Exception('Error fetching variants: ' . $e->getMessage());
        }
    }

    /**
     * Create a new variant for a product
     */
    public function createVariant($productId, $variantData)
    {
        $store = $this->storeContextService->findStoreByProduct($productId);

        // First, let's check the product options and existing variants
        try {
            // Get product details to understand its option structure
            $productResponse = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->get("https://{$store->shop_url}/admin/api/2024-04/products/{$productId}.json");

            if ($productResponse->successful()) {
                $product = $productResponse->json()['product'];
                $productOptions = $product['options'] ?? [];

                logger()->info('Product options structure', [
                    'product_id' => $productId,
                    'options' => $productOptions,
                    'options_count' => count($productOptions)
                ]);

                // If product has only default option "Title", we need to add a proper option to support multiple variants
                if (count($productOptions) === 1 &&
                    isset($productOptions[0]['name']) &&
                    $productOptions[0]['name'] === 'Title') {

                    $existingVariants = $this->getProductVariants($productId);
                    if (count($existingVariants) >= 1) {
                        // Auto-fix by adding a "Style" option to allow multiple variants
                        logger()->info('Auto-fixing product to support multiple variants', [
                            'product_id' => $productId
                        ]);

                        $this->convertProductToMultiVariant($productId, $variantData['title'] ?? 'New Variant');
                    }
                }
            }

            $existingVariants = $this->getProductVariants($productId);
            $existingTitles = array_map(function ($variant) {
                return strtolower($variant['title'] ?? '');
            }, $existingVariants);

            $newTitle = strtolower($variantData['title'] ?? '');

            logger()->info('Existing variants before creation', [
                'product_id' => $productId,
                'existing_titles' => $existingTitles,
                'new_title' => $variantData['title'] ?? 'No Title Provided'
            ]);

            // Check for title conflicts
            if (in_array($newTitle, $existingTitles)) {
                throw new \Exception("A variant with the title '{$variantData['title']}' already exists for this product. Please use a different title.");
            }

        } catch (\Exception $e) {
            // If it's our custom error, re-throw it
            if (strpos($e->getMessage(), 'This product uses the default') !== false ||
                strpos($e->getMessage(), 'already exists for this product') !== false) {
                throw $e;
            }

            logger()->warning('Could not fetch product/variants for debugging', [
                'product_id' => $productId,
                'error' => $e->getMessage()
            ]);
        }

        // Prepare variant payload
        $payload = [
            'variant' => [
                'product_id' => $productId,
                'price' => $variantData['price'] ?? '0.00',
                'inventory_management' => isset($variantData['inventory_quantity']) && $variantData['inventory_quantity'] > 0 ? 'shopify' : null,
                'inventory_policy' => 'deny',
                'inventory_quantity' => $variantData['inventory_quantity'] ?? 0,
            ]
        ];

        // For products with Style option, use option1 instead of title
        // Check if we just converted the product or if it already has options
        $shouldUseOptions = false;
        try {
            $productResponse = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->get("https://{$store->shop_url}/admin/api/2024-04/products/{$productId}.json");

            if ($productResponse->successful()) {
                $product = $productResponse->json()['product'];
                $options = $product['options'] ?? [];

                // If product has Style option or multiple options, use option1
                if (count($options) > 1 ||
                    (count($options) === 1 && isset($options[0]['name']) && $options[0]['name'] !== 'Title')) {
                    $shouldUseOptions = true;
                    $payload['variant']['option1'] = $variantData['title'] ?? 'New Variant';
                }
            }
        } catch (\Exception $e) {
            logger()->warning('Could not check product options for variant creation', [
                'error' => $e->getMessage()
            ]);
        }

        // Add title if not using options (fallback for single-variant products)
        if (!$shouldUseOptions && !empty($variantData['title'])) {
            $payload['variant']['title'] = $variantData['title'];
        }

        // Add optional fields
        if (!empty($variantData['sku'])) {
            $payload['variant']['sku'] = $variantData['sku'];
        }
        if (!empty($variantData['compare_at_price'])) {
            $payload['variant']['compare_at_price'] = $variantData['compare_at_price'];
        }
        if (!empty($variantData['weight'])) {
            $payload['variant']['weight'] = $variantData['weight'];
            $payload['variant']['weight_unit'] = 'kg';
        }
        if (!empty($variantData['barcode'])) {
            $payload['variant']['barcode'] = $variantData['barcode'];
        }
        // Handle option fields - only include if they have actual values
        // Don't send empty strings as Shopify will use them to generate titles
        if (!empty($variantData['option1'])) {
            $payload['variant']['option1'] = $variantData['option1'];
        }
        if (!empty($variantData['option2'])) {
            $payload['variant']['option2'] = $variantData['option2'];
        }
        if (!empty($variantData['option3'])) {
            $payload['variant']['option3'] = $variantData['option3'];
        }

        try {
            // Log the payload being sent to Shopify for debugging
            logger()->info('Creating variant in Shopify', [
                'product_id' => $productId,
                'payload' => $payload,
                'shop_url' => $store->shop_url
            ]);

            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
                'Content-Type' => 'application/json',
            ])->post("https://{$store->shop_url}/admin/api/2024-04/products/{$productId}/variants.json", $payload);

            if ($response->failed()) {
                // Log the full error response for debugging
                logger()->error('Failed to create variant in Shopify', [
                    'product_id' => $productId,
                    'payload' => $payload,
                    'response_status' => $response->status(),
                    'response_body' => $response->body(),
                    'shop_url' => $store->shop_url
                ]);

                throw new \Exception('Failed to create variant in Shopify: ' . $response->body());
            }

            $variant = $response->json()['variant'];

            // Set inventory level if specified
            if (isset($variantData['inventory_quantity']) && $variantData['inventory_quantity'] > 0) {
                $inventoryService = app(ShopifyInventoryService::class);
                try {
                    $inventoryService->updateVariantInventory($store, $variant['id'], $variantData['inventory_quantity']);
                } catch (\Exception $e) {
                    // Log but don't fail
                    logger()->error('Failed to set inventory for new variant', [
                        'variant_id' => $variant['id'],
                        'error' => $e->getMessage()
                    ]);
                }
            }

            // Update local product record
            $this->updateLocalProductFromShopify($productId);

            return $variant;

        } catch (\Exception $e) {
            throw new \Exception('Error creating variant: ' . $e->getMessage());
        }
    }

    /**
     * Update an existing variant
     */
    public function updateVariant($productId, $variantId, $variantData)
    {
        $store = $this->storeContextService->findStoreByProduct($productId);

        // Prepare update payload
        $payload = [
            'variant' => [
                'id' => $variantId,
            ]
        ];

        // Add fields to update
        if (isset($variantData['title'])) {
            $payload['variant']['title'] = $variantData['title'];
        }
        if (isset($variantData['price'])) {
            $payload['variant']['price'] = $variantData['price'];
        }
        if (isset($variantData['sku'])) {
            $payload['variant']['sku'] = $variantData['sku'];
        }
        if (isset($variantData['compare_at_price'])) {
            $payload['variant']['compare_at_price'] = $variantData['compare_at_price'];
        }
        if (isset($variantData['weight'])) {
            $payload['variant']['weight'] = $variantData['weight'];
            $payload['variant']['weight_unit'] = 'kg';
        }
        if (isset($variantData['barcode'])) {
            $payload['variant']['barcode'] = $variantData['barcode'];
        }

        // Handle option fields - only include if they have actual values
        // Don't send empty strings as Shopify will use them to generate titles
        if (isset($variantData['option1']) && !empty($variantData['option1'])) {
            $payload['variant']['option1'] = $variantData['option1'];
        }
        if (isset($variantData['option2']) && !empty($variantData['option2'])) {
            $payload['variant']['option2'] = $variantData['option2'];
        }
        if (isset($variantData['option3']) && !empty($variantData['option3'])) {
            $payload['variant']['option3'] = $variantData['option3'];
        }

        try {
            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
                'Content-Type' => 'application/json',
            ])->put("https://{$store->shop_url}/admin/api/2024-04/variants/{$variantId}.json", $payload);

            if ($response->failed()) {
                throw new \Exception('Failed to update variant in Shopify: ' . $response->body());
            }

            $variant = $response->json()['variant'];

            // Update inventory if specified
            if (isset($variantData['inventory_quantity'])) {
                $inventoryService = app(ShopifyInventoryService::class);
                try {
                    $inventoryService->updateVariantInventory($store, $variantId, $variantData['inventory_quantity']);
                } catch (\Exception $e) {
                    // Log but don't fail
                    logger()->error('Failed to update inventory for variant', [
                        'variant_id' => $variantId,
                        'error' => $e->getMessage()
                    ]);
                }
            }

            // Update local product record
            $this->updateLocalProductFromShopify($variant['product_id']);

            return $variant;

        } catch (\Exception $e) {
            throw new \Exception('Error updating variant: ' . $e->getMessage());
        }
    }

    /**
     * Delete a variant
     */
    public function deleteVariant($productId, $variantId)
    {
        $store = $this->storeContextService->findStoreByProduct($productId);

        try {
            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->delete("https://{$store->shop_url}/admin/api/2024-04/products/{$productId}/variants/{$variantId}.json");

            if ($response->failed()) {
                throw new \Exception('Failed to delete variant from Shopify: ' . $response->body());
            }

            // Update local product record
            $this->updateLocalProductFromShopify($productId);

            return true;

        } catch (\Exception $e) {
            throw new \Exception('Error deleting variant: ' . $e->getMessage());
        }
    }

    /**
     * Get full product data from Shopify
     */
    private function getShopifyProduct($productId)
    {
        $store = $this->storeContextService->findStoreByProduct($productId);

        try {
            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->get("https://{$store->shop_url}/admin/api/2024-04/products/{$productId}.json");

            if ($response->failed()) {
                throw new \Exception('Failed to fetch product from Shopify: ' . $response->body());
            }

            return $response->json()['product'];

        } catch (\Exception $e) {
            throw new \Exception('Error fetching product: ' . $e->getMessage());
        }
    }

    /**
     * Get product options
     */
    public function getProductOptions($productId)
    {
        try {
            $product = $this->getShopifyProduct($productId);
            return $product['options'] ?? [];
        } catch (\Exception $e) {
            throw new \Exception('Error fetching product options: ' . $e->getMessage());
        }
    }

    /**
     * Convert a single-variant product to support multiple variants
     */
    private function convertProductToMultiVariant($productId, $newVariantTitle): void
    {
        $store = $this->storeContextService->findStoreByProduct($productId);

        try {
            // Get existing variants
            $existingVariants = $this->getProductVariants($productId);

            // Update product to have a "Style" option with values for existing and new variants
            $updatePayload = [
                'product' => [
                    'id' => $productId,
                    'options' => [
                        [
                            'name' => 'Style',
                            'values' => [
                                'Default',  // For the existing variant
                                $newVariantTitle  // For the new variant
                            ]
                        ]
                    ]
                ]
            ];

            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
                'Content-Type' => 'application/json',
            ])->put("https://{$store->shop_url}/admin/api/2024-04/products/{$productId}.json", $updatePayload);

            if ($response->failed()) {
                logger()->error('Failed to convert product to multi-variant', [
                    'product_id' => $productId,
                    'response' => $response->body()
                ]);
                throw new \Exception('Failed to update product options for multi-variant support');
            }

            // Now update the existing variant to use the new option structure
            if (!empty($existingVariants)) {
                $existingVariantId = $existingVariants[0]['id'];
                $updateVariantPayload = [
                    'variant' => [
                        'id' => $existingVariantId,
                        'option1' => 'Default'
                    ]
                ];

                Http::withHeaders([
                    'X-Shopify-Access-Token' => $store->access_token,
                    'Content-Type' => 'application/json',
                ])->put("https://{$store->shop_url}/admin/api/2024-04/variants/{$existingVariantId}.json", $updateVariantPayload);
            }

            logger()->info('Successfully converted product to multi-variant', [
                'product_id' => $productId,
                'new_variant_title' => $newVariantTitle
            ]);

        } catch (\Exception $e) {
            logger()->error('Error converting product to multi-variant', [
                'product_id' => $productId,
                'error' => $e->getMessage()
            ]);
            throw new \Exception('Failed to prepare product for multiple variants: ' . $e->getMessage());
        }
    }

    /**
     * Update local product record from Shopify data
     */
    private function updateLocalProductFromShopify($productId)
    {
        $store = $this->storeContextService->findStoreByProduct($productId);

        try {
            // Fetch updated product data from Shopify
            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->get("https://{$store->shop_url}/admin/api/2024-04/products/{$productId}.json");

            if ($response->successful()) {
                $product = $response->json()['product'];

                // Find and update local product record
                $localProduct = ShopifyProduct::where('product_id', $productId)
                    ->where('shop_url', $store->shop_url)
                    ->first();

                if ($localProduct) {
                    $localProduct->update([
                        'title' => $product['title'],
                        'description' => $product['body_html'] ?? null,
                        'vendor' => $product['vendor'] ?? null,
                        'product_type' => $product['product_type'] ?? null,
                        'status' => $product['status'],
                        'price' => optional($product['variants'][0])['price'] ?? null,
                        'image_url' => optional($product['image'])['src'] ?? null,
                        'inventory_quantity' => collect($product['variants'])->sum('inventory_quantity'),
                        'tags' => $product['tags'] ?? null,
                        'variants_count' => count($product['variants']),
                        'updated_at_shopify' => $product['updated_at'],
                        'raw_data' => json_encode($product),
                    ]);
                }
            }
        } catch (\Exception $e) {
            logger()->error('Failed to update local product record', [
                'product_id' => $productId,
                'error' => $e->getMessage()
            ]);
        }
    }

    /**
     * @throws ConnectionException
     */
    public function updateShopifyProductOptions($shopifyProductId, array $options)
    {
        $store = $this->storeContextService->findStoreByProduct($shopifyProductId);

        $variantCombinations = $this->generateVariantCombinations($options);

        $variants = array_map(function ($combination) {
            return [
                'option1' => $combination[0] ?? null,
                'option2' => $combination[1] ?? null,
                'option3' => $combination[2] ?? null,
                'price' => '0.00',
                'inventory_quantity' => 0,
            ];
        }, $variantCombinations);

        $response = Http::withHeaders([
            'X-Shopify-Access-Token' => $store->access_token,
            'Content-Type' => 'application/json',
        ])->put("https://{$store->shop_url}/admin/api/2024-04/products/{$shopifyProductId}.json", [
            'product' => [
                'id' => $shopifyProductId,
                'options' => $options,
                'variants' => $variants,
            ]
        ]);

        if ($response->failed()) {
            throw new \Exception('Failed to update Shopify product: ' . $response->body());
        }

        return $response->json();
    }

    private function generateVariantCombinations(array $options): ?array
    {
        $values = array_column($options, 'values');
        if (empty($values)) return [];

        $combinations = [[]];
        foreach ($values as $optionValues) {
            $tmp = [];
            foreach ($combinations as $combination) {
                foreach ($optionValues as $value) {
                    $tmp[] = array_merge($combination, [$value]);
                }
            }
            $combinations = $tmp;
        }
        return $combinations;
    }

    public function cleanupUnusedOptionValues($productId)
    {
        try {
            $variants = $this->getProductVariants($productId);
            $options = $this->getProductOptions($productId);


            $this->updateShopifyProductOptions($productId, $options);

            $updatedOptions = [];

            foreach ($options as $optionIndex => $option) {
                $optionKey = 'option' . ($optionIndex + 1);

                // Get all values used by existing variants for this option
                $usedValues = array_unique(array_filter(array_map(function ($variant) use ($optionKey) {
                    return $variant[$optionKey] ?? '';
                }, $variants)));

                // Filter option values to only include used ones
                $cleanedValues = array_intersect($option['values'], $usedValues);
                if (!empty($cleanedValues)) {
                    $updatedOptions[] = [
                        'name' => $option['name'],
                        'values' => array_values($cleanedValues)
                    ];
                }
                // Update product options
                if (count($updatedOptions) !== count($options) ||
                    json_encode($updatedOptions) !== json_encode($options)) {
                    $this->updateShopifyProductOptions($productId, $updatedOptions);
                }
            }
            return $updatedOptions;

        } catch (\Exception $e) {
            logger()->error('Error cleaning up unused option values', [
                'product_id' => $productId,
                'error' => $e->getMessage()
            ]);
            throw new \Exception('Error cleaning up option values: ' . $e->getMessage());
        }

    }
}
