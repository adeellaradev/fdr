<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Auth;
use App\Models\ShopifyStore;

class ShopifyInventoryService
{
    public function getProductInventory($store, $productId)
    {
        try {
            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->get("https://{$store->shop_url}/admin/api/2024-04/products/{$productId}.json");

            if ($response->failed()) {
                throw new \Exception('Failed to fetch product from Shopify: ' . $response->body());
            }
            $product = $response->json()['product'] ?? null;
            if (!$product) {
                throw new \Exception('Product not found in Shopify');
            }

            // Get inventory for all variants
            $inventoryData = [];
            foreach ($product['variants'] as $variant) {
                $inventoryData[] = [
                    'variant_id' => $variant['id'],
                    'title' => $variant['title'],
                    'sku' => $variant['sku'],
                    'price' => $variant['price'],
                    'compare_at_price' => $variant['compare_at_price'],
                    'inventory_quantity' => $variant['inventory_quantity'],
                    'inventory_management' => $variant['inventory_management'],
                    'inventory_policy' => $variant['inventory_policy'],
                    'weight' => $variant['weight'],
                    'weight_unit' => $variant['weight_unit'],
                ];
            }

            return [
                'product_id' => $product['id'],
                'title' => $product['title'],
                'vendor' => $product['vendor'],
                'product_type' => $product['product_type'],
                'variants' => $inventoryData,
                'total_inventory' => array_sum(array_column($inventoryData, 'inventory_quantity')),
            ];

        } catch (\Exception $e) {
            throw new \Exception('Error fetching inventory: ' . $e->getMessage());
        }
    }

    public function updateVariantInventory($store, $variantId, $quantity, $locationId = null)
    {
        // First, get inventory item ID for the variant
        $variantResponse = Http::withHeaders([
            'X-Shopify-Access-Token' => $store->access_token,
        ])->get("https://{$store->shop_url}/admin/api/2024-04/variants/{$variantId}.json");

        if ($variantResponse->failed()) {
            throw new \Exception('Failed to fetch variant from Shopify');
        }

        $variant = $variantResponse->json()['variant'];
        $inventoryItemId = $variant['inventory_item_id'];

        // Get locations if locationId is not provided
        if (!$locationId) {
            $locationsResponse = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->get("https://{$store->shop_url}/admin/api/2024-04/locations.json");

            if ($locationsResponse->failed()) {
                throw new \Exception('Failed to fetch locations from Shopify');
            }

            $locations = $locationsResponse->json()['locations'];
            $locationId = $locations[0]['id']; // Use first location as default
        }

        // Update inventory level
        $response = Http::withHeaders([
            'X-Shopify-Access-Token' => $store->access_token,
        ])->post("https://{$store->shop_url}/admin/api/2024-04/inventory_levels/set.json", [
            'location_id' => $locationId,
            'inventory_item_id' => $inventoryItemId,
            'available' => $quantity,
        ]);

        if ($response->failed()) {
            throw new \Exception('Failed to update inventory in Shopify: ' . $response->body());
        }

        return $response->json();
    }

    public function updateVariantPrice($store, $variantId, $price, $compareAtPrice = null)
    {
        $updateData = [
            'variant' => [
                'id' => $variantId,
                'price' => $price,
            ]
        ];

        if ($compareAtPrice !== null) {
            $updateData['variant']['compare_at_price'] = $compareAtPrice;
        }

        try {
            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->put("https://{$store->shop_url}/admin/api/2024-04/variants/{$variantId}.json", $updateData);

            if ($response->failed()) {
                throw new \Exception('Failed to update variant price in Shopify: ' . $response->body());
            }

            return $response->json();

        } catch (\Exception $e) {
            throw new \Exception('Error updating variant price: ' . $e->getMessage());
        }
    }

    public function getInventoryLevels($locationId = null)
    {
        $store = selected_store();

        $params = [];
        if ($locationId) {
            $params['location_ids'] = $locationId;
        }

        try {
            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->get("https://{$store->shop_url}/admin/api/2024-04/inventory_levels.json", $params);

            if ($response->failed()) {
                throw new \Exception('Failed to fetch inventory levels from Shopify: ' . $response->body());
            }

            return $response->json()['inventory_levels'] ?? [];

        } catch (\Exception $e) {
            throw new \Exception('Error fetching inventory levels: ' . $e->getMessage());
        }
    }

    public function getLocations()
    {
        $store = selected_store();

        try {
            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->get("https://{$store->shop_url}/admin/api/2024-04/locations.json");

            if ($response->failed()) {
                throw new \Exception('Failed to fetch locations from Shopify: ' . $response->body());
            }

            return $response->json()['locations'] ?? [];

        } catch (\Exception $e) {
            throw new \Exception('Error fetching locations: ' . $e->getMessage());
        }
    }
}
