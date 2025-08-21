<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class ShopifyImageService
{
    public function __construct(
        private readonly ShopifyStoreContextService  $storeContextService
     ){}
    /**
     * Upload multiple images to a product
     */
    public function uploadProductImages($productId, array $images)
    {
        $store = selected_store();
        if (!$store) {
            throw new \Exception('No store found');
        }

        $uploadedImages = [];

        foreach ($images as $imageData) {
            try {
                $imageId = null;

                if (isset($imageData['file']) && $imageData['file'] instanceof UploadedFile) {
                    // Handle file upload
                    $imageId = $this->uploadFileToShopify($productId, $imageData['file'], $imageData['alt'] ?? '');
                } elseif (isset($imageData['url']) && filter_var($imageData['url'], FILTER_VALIDATE_URL)) {
                    // Handle URL-based image
                    $imageId = $this->addImageFromUrl($productId, $imageData['url'], $imageData['alt'] ?? '');
                }

                if ($imageId) {
                    $uploadedImages[] = [
                        'id' => $imageId,
                        'url' => $imageData['url'] ?? '',
                        'alt' => $imageData['alt'] ?? '',
                    ];
                }
            } catch (\Exception $e) {
                logger()->error('Failed to upload product image', [
                    'product_id' => $productId,
                    'image_data' => $imageData,
                    'error' => $e->getMessage()
                ]);
            }
        }

        return $uploadedImages;
    }

    /**
     * Upload an image file to Shopify product
     */
    private function uploadFileToShopify($productId, UploadedFile $file, $alt = '')
    {
        $store = selected_store();

        // Convert file to base64 for Shopify API
        $imageContent = base64_encode(file_get_contents($file->getPathname()));

        $payload = [
            'image' => [
                'product_id' => $productId,
                'attachment' => $imageContent,
                'filename' => $file->getClientOriginalName(),
                'alt' => $alt,
            ]
        ];

        $response = Http::withHeaders([
            'X-Shopify-Access-Token' => $store->access_token,
            'Content-Type' => 'application/json',
        ])->post("https://{$store->shop_url}/admin/api/2024-04/products/{$productId}/images.json", $payload);

        if ($response->failed()) {
            logger()->error('Failed to upload image to Shopify', [
                'product_id' => $productId,
                'filename' => $file->getClientOriginalName(),
                'response' => $response->body()
            ]);
            throw new \Exception('Failed to upload image to Shopify: ' . $response->body());
        }

        $result = $response->json();
        return $result['image']['id'] ?? null;
    }

    /**
     * Add image from URL to Shopify product
     */
    private function addImageFromUrl($productId, $url, $alt = '')
    {
        $store = selected_store();

        $payload = [
            'image' => [
                'product_id' => $productId,
                'src' => $url,
                'alt' => $alt,
            ]
        ];

        $response = Http::withHeaders([
            'X-Shopify-Access-Token' => $store->access_token,
            'Content-Type' => 'application/json',
        ])->post("https://{$store->shop_url}/admin/api/2024-04/products/{$productId}/images.json", $payload);

        if ($response->failed()) {
            logger()->error('Failed to add image URL to Shopify', [
                'product_id' => $productId,
                'url' => $url,
                'response' => $response->body()
            ]);
            throw new \Exception('Failed to add image to Shopify: ' . $response->body());
        }

        $result = $response->json();
        return $result['image']['id'] ?? null;
    }

    /**
     * Upload images for a variant
     */
    public function uploadVariantImages($productId, $variantId, array $images)
    {
        // First upload images to the product
        $uploadedImages = $this->uploadProductImages($productId, $images);

        // Then associate them with the variant
        foreach ($uploadedImages as $image) {
            $this->associateImageWithVariant($productId, $image['id'], $variantId);
        }

        return $uploadedImages;
    }

    /**
     * Associate an image with a variant
     */
    private function associateImageWithVariant($productId, $imageId, $variantId)
    {
        $store = selected_store();

        $payload = [
            'image' => [
                'id' => $imageId,
                'variant_ids' => [$variantId]
            ]
        ];

        $response = Http::withHeaders([
            'X-Shopify-Access-Token' => $store->access_token,
            'Content-Type' => 'application/json',
        ])->put("https://{$store->shop_url}/admin/api/2024-04/products/{$productId}/images/{$imageId}.json", $payload);

        if ($response->failed()) {
            logger()->error('Failed to associate image with variant', [
                'product_id' => $productId,
                'image_id' => $imageId,
                'variant_id' => $variantId,
                'response' => $response->body()
            ]);
        }

        return $response->successful();
    }

    /**
     * Get all images for a product
     */
    public function getProductImages($productId)
    {
        $store = $this->storeContextService->findStoreByProduct($productId);
        try {
            $url = "https://{$store->shop_url}/admin/api/2024-04/products/{$productId}/images.json";
            logger()->info('🔍 Fetching product images', [
                'product_id' => $productId,
                'url' => $url,
                'shop_url' => $store->shop_url
            ]);

            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->get($url);

            logger()->info('🔍 Shopify image API response', [
                'status' => $response->status(),
                'response' => $response->json()
            ]);

            if ($response->failed()) {
                throw new \Exception('Failed to fetch product images from Shopify');
            }

            $images = $response->json()['images'] ?? [];
            logger()->info('🔍 Final images returned', ['images' => $images]);

            return $images;
        } catch (\Exception $e) {
            logger()->error('Error fetching product images', [
                'product_id' => $productId,
                'error' => $e->getMessage()
            ]);
            return [];
        }
    }

    /**
     * Delete an image from a product
     */
    public function deleteProductImage($productId, $imageId)
    {
        $store = selected_store();
        if (!$store) {
            throw new \Exception('No store found');
        }

        try {
            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->delete("https://{$store->shop_url}/admin/api/2024-04/products/{$productId}/images/{$imageId}.json");

            if ($response->failed()) {
                throw new \Exception('Failed to delete image from Shopify: ' . $response->body());
            }

            return true;
        } catch (\Exception $e) {
            logger()->error('Error deleting product image', [
                'product_id' => $productId,
                'image_id' => $imageId,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * Update image details
     */
    public function updateProductImage($productId, $imageId, array $data)
    {
        $store = selected_store();
        if (!$store) {
            throw new \Exception('No store found');
        }

        $payload = [
            'image' => [
                'id' => $imageId,
                'alt' => $data['alt'] ?? '',
            ]
        ];

        try {
            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
                'Content-Type' => 'application/json',
            ])->put("https://{$store->shop_url}/admin/api/2024-04/products/{$productId}/images/{$imageId}.json", $payload);

            if ($response->failed()) {
                throw new \Exception('Failed to update image in Shopify: ' . $response->body());
            }

            return $response->json()['image'] ?? null;
        } catch (\Exception $e) {
            logger()->error('Error updating product image', [
                'product_id' => $productId,
                'image_id' => $imageId,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }
}
