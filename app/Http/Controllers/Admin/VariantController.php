<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\EntityFlag;
use App\Services\ShopifyStoreContextService;
use App\Services\ShopifyVariantService;
use App\Services\ShopifyImageService;
use App\Models\ShopifyProduct;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class VariantController extends Controller
{
    public function __construct(
        private readonly ShopifyStoreContextService $storeContextService
    ){}

    protected ?array $storeUrls = null;

    /**
     * Helper method to get Shopify product ID from local product ID or direct Shopify ID
     */
    private function getShopifyProductId(int|string $productId): string
    {
        $store = $this->storeContextService->findStoreByProduct($productId);

        if (!$store || empty($store->shop_url)) {
            throw new \RuntimeException('Unable to resolve store for the provided product identifier.');
        }

        $record = ShopifyProduct::query()
            ->where('shop_url', $store->shop_url)
            ->where(function ($q) use ($productId) {
                $q->where('id', $productId)
                    ->orWhere('product_id', $productId);
            })
            ->select(['id', 'product_id'])
            ->first();

        if (!$record || empty($record->product_id)) {
            throw (new ModelNotFoundException("Product not found for store {$store->shop_url}."))
                ->setModel(ShopifyProduct::class);
        }

        return (string) $record->product_id;
    }

    /**
     * Get all variants for a product
     */
    public function index($productId, ShopifyVariantService $variantService)
    {
        try {
            $shopifyProductId = $this->getShopifyProductId($productId);
            $variants = $variantService->getProductVariants($shopifyProductId);
            $options = $variantService->getProductOptions($shopifyProductId);

            // Also fetch the product data to get images for variant matching
            $store = $this->storeContextService->findStoreByProduct($shopifyProductId);

            $productResponse = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->get("https://{$store->shop_url}/admin/api/2024-04/products/{$shopifyProductId}.json");

            $product = null;
            if ($productResponse->successful()) {
                $product = $productResponse->json()['product'] ?? null;
            }

            return response()->json([
                'variants' => $variants,
                'options' => $options,
                'product' => $product, // Include product data for image matching
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to fetch variants',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Create a new variant
     */
    public function store($productId, Request $request, ShopifyVariantService $variantService)
    {
        $data = $request->validate([
            'title' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'compare_at_price' => 'nullable|numeric|min:0',
            'sku' => 'nullable|string',
            'inventory_quantity' => 'required|integer|min:0',
            'weight' => 'nullable|numeric|min:0',
            'barcode' => 'nullable|string',
            'option1' => 'nullable|string',
            'option2' => 'nullable|string',
            'option3' => 'nullable|string',
        ]);

        try {
            $shopifyProductId = $this->getShopifyProductId($productId);
            $variant = $variantService->createVariant($shopifyProductId, $data);

            return response()->json([
                'success' => true,
                'message' => 'Variant created successfully',
                'variant' => $variant
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to create variant',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update an existing variant
     */
    public function update($productId, $variantId, Request $request, ShopifyVariantService $variantService)
    {
        $data = $request->validate([
            'title' => 'nullable|string',
            'price' => 'sometimes|numeric|min:0',
            'compare_at_price' => 'nullable|numeric|min:0',
            'sku' => 'nullable|string',
            'inventory_quantity' => 'sometimes|integer|min:0',
            'weight' => 'nullable|numeric|min:0',
            'barcode' => 'nullable|string',
            'option1' => 'nullable|string',
            'option2' => 'nullable|string',
            'option3' => 'nullable|string',
        ]);

        try {
            $variant = $variantService->updateVariant($productId, $variantId, $data);

            return response()->json([
                'success' => true,
                'message' => 'Variant updated successfully',
                'variant' => $variant
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to update variant',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Delete a variant
     */
    public function destroy($productId, $variantId, ShopifyVariantService $variantService)
    {
        try {
            $shopifyProductId = $this->getShopifyProductId($productId);
            $variantService->deleteVariant($shopifyProductId, $variantId);

            return response()->json([
                'success' => true,
                'message' => 'Variant deleted successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to delete variant',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update product options
     */
    public function updateOptions($productId, Request $request, ShopifyVariantService $variantService)
    {
        // Log the incoming request data
        logger()->info('Received options update request', [
            'product_id' => $productId,
            'request_data' => $request->all()
        ]);

        $data = $request->validate([
            'options' => 'required|array',
            'options.*.name' => 'required|string',
            'options.*.values' => 'required|array',
            'options.*.values.*' => 'required|string',
            'generate_variants' => 'boolean'
        ]);

        try {
            $shopifyProductId = $this->getShopifyProductId($productId);

            logger()->info('Processing options update', [
                'product_id' => $productId,
                'shopify_product_id' => $shopifyProductId,
                'validated_data' => $data
            ]);

            $createdVariants = [];

            // Update product options (this will now work because variants exist for new values)
            $options = $variantService->updateShopifyProductOptions($shopifyProductId, $data['options']);

            $response = [
                'success' => true,
                'message' => 'Product options updated successfully',
                'options' => $options
            ];

            if (!empty($createdVariants)) {
                $response['created_variants'] = $createdVariants;
            }

            logger()->info('Options update completed successfully', [
                'product_id' => $productId,
                'updated_options' => $options,
            ]);

             EntityFlag::recordSyncState(EntityFlag::PRODUCT, $productId, false);

            return response()->json($response);

        } catch (\Exception $e) {
            logger()->error('Options update failed', [
                'product_id' => $productId,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'error' => 'Failed to update product options',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Clean up unused option values
     */
    public function cleanupOptions($productId, ShopifyVariantService $variantService)
    {
        try {
            $shopifyProductId = $this->getShopifyProductId($productId);
            $options = $variantService->cleanupUnusedOptionValues($shopifyProductId);

            return response()->json([
                'success' => true,
                'message' => 'Unused option values cleaned up successfully',
                'options' => $options
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to cleanup option values',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Upload images to a variant
     */
    public function uploadImages($productId, $variantId, Request $request, ShopifyImageService $imageService)
    {
        $request->validate([
            'images' => 'sometimes|array',
            'images.*' => 'image|max:10240', // 10MB max per image
            'image_urls' => 'sometimes|array',
            'image_urls.*' => 'url',
            'alt' => 'sometimes|array',
        ]);

        try {
            $imageData = [];

            // Process uploaded files
            if ($request->hasFile('images')) {
                foreach ($request->file('images') as $index => $file) {
                    $imageData[] = [
                        'file' => $file,
                        'alt' => $request->input("alt.{$index}", ''),
                    ];
                }
            }

            // Process URL-based images
            if ($request->has('image_urls')) {
                foreach ($request->input('image_urls', []) as $index => $url) {
                    if (!empty($url)) {
                        $imageData[] = [
                            'url' => $url,
                            'alt' => $request->input("alt.{$index}", ''),
                        ];
                    }
                }
            }

            if (empty($imageData)) {
                return response()->json([
                    'error' => 'No images provided',
                    'message' => 'Please provide either image files or image URLs'
                ], 400);
            }

            $uploadedImages = $imageService->uploadVariantImages($productId, $variantId, $imageData);

            return response()->json([
                'success' => true,
                'message' => count($uploadedImages) . ' images uploaded to variant successfully',
                'images' => $uploadedImages
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to upload variant images',
                'message' => $e->getMessage()
            ], 500);
        }
    }
}
