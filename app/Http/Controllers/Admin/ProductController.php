<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Imports\ProductsImport;
use App\Models\EntityFlag;
use App\Models\ShopifyStore;
use App\Services\ShopifyStoreContextService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Models\ShopifyProduct;
use App\Services\ShopifyInventoryService;
use App\Services\ShopifyImageService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;

class ProductController extends Controller
{
    public function __construct(
        private readonly ShopifyStoreContextService  $storeContextService
    ){}

    protected ?array $storeUrls = null;

    public function index()
    {
        $shopUrls = $this->storeContextService->storeUrls();

        $products = ShopifyProduct::query()
            ->whereIn('shop_url', $shopUrls)
            ->byFilters()
            ->paginate();

        $statusCounts = ShopifyProduct::query()
            ->whereIn('shop_url', $shopUrls)
            ->select('status', DB::raw('COUNT(*) as count'))
            ->groupBy('status')
            ->pluck('count', 'status');

        return response()->json([
            'data' => $products,
            'status_counts' => $statusCounts,
        ]);
    }

    public function show($id)
    {
        $shopUrls = $this->storeContextService->storeUrls();

        $product = ShopifyProduct::whereIn('shop_url', $shopUrls)->findOrFail($id);

        return response()->json($product);
    }

    public function getInventory($id, ShopifyInventoryService $inventoryService)
    {
        try {
            $shopUrls = $this->storeContextService->storeUrls();

            $product = ShopifyProduct::with(['store'])->whereIn('shop_url', $shopUrls)->findOrFail($id);

            // Get live inventory data from Shopify using the product_id from Shopify
            $inventoryData = $inventoryService->getProductInventory($product->store, $product->product_id);

            // Merge with local product data
            $inventoryData['local_product'] = $product;

            return response()->json($inventoryData);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to fetch inventory data',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    public function updateInventory($id, Request $request, ShopifyInventoryService $inventoryService)
    {
        try {
            $request->validate([
                'variant_id' => 'required|integer',
                'quantity' => 'required|integer|min:0',
                'location_id' => 'nullable|integer',
            ]);

            $shopUrls = $this->storeContextService->storeUrls();

            $product = ShopifyProduct::with(['store'])->whereIn('shop_url', $shopUrls)->findOrFail($id);

            $result = $inventoryService->updateVariantInventory(
                $product->store,
                $request->variant_id,
                $request->quantity,
                $request->location_id
            );

            // Update local database

            $product->update([
                'inventory_quantity' => $request->quantity,
                'updated_at_shopify' => now(),
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Inventory updated successfully',
                'data' => $result
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to update inventory',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    public function updatePrice($id, Request $request, ShopifyInventoryService $inventoryService)
    {
        try {
            $request->validate([
                'variant_id' => 'required|integer',
                'price' => 'required|numeric|min:0',
                'compare_at_price' => 'nullable|numeric|min:0',
            ]);

            $shopUrls = $this->storeContextService->storeUrls();

            $product = ShopifyProduct::with(['store'])->whereIn('shop_url', $shopUrls)->findOrFail($id);

            $result = $inventoryService->updateVariantPrice(
                $product->store,
                $request->variant_id,
                $request->price,
                $request->compare_at_price
            );

            // Update local database
            $product->update([
                'price' => $request->price,
                'updated_at_shopify' => now(),
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Price updated successfully',
                'data' => $result
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to update price',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    public function create()
    {
        return Inertia::render('admin/create-product');
    }

    public function store(Request $request, ShopifyInventoryService $inventoryService, ShopifyImageService $imageService)
    {
        // Validate input
        $data = $request->validate([
            'title' => 'required|string',
            'body_html' => 'nullable|string',
            'vendor' => 'nullable|string',
            'product_type' => 'nullable|string',
            'price' => 'nullable|numeric',
            'tags' => 'nullable|string',
            'status' => 'nullable|in:active,draft,archived',
            'store_id' => 'required|numeric',
            'image_url' => 'nullable|url',
            'inventory_quantity' => 'nullable|integer',
            'variants' => 'nullable|array',
            'variants.*.title' => 'nullable|string',
            'variants.*.price' => 'required|numeric|min:0',
            'images' => 'nullable|array',
            'variants.*.compareAtPrice' => 'nullable|numeric|min:0',
            'variants.*.sku' => 'nullable|string',
            'variants.*.inventoryQuantity' => 'required|integer|min:0',
            'variants.*.weight' => 'nullable|numeric|min:0',
            'variants.*.barcode' => 'nullable|string',
            'variants.*.option1' => 'nullable|string',
            'variants.*.option2' => 'nullable|string',
            'variants.*.option3' => 'nullable|string',
            'options' => 'nullable|array',
            'options.*.name' => 'required|string',
            'options.*.values' => 'required|array',
            'options.*.values.*' => 'required|string',
        ]);

        // Get selected store
        $stores = get_user_stores();

        $storeId = $request->store_id;

        if (! in_array($storeId, $stores->pluck('id')->toArray()) ) {
            return back()->withErrors(['error' => 'No store found']);
        }

        $store = ShopifyStore::findOrFail($storeId);

        $shop = $store->shop_url;
        $url = "https://{$shop}/admin/api/2024-04/products.json";

        // Prepare variants data
        $variants = $data['variants'] ?? [];
        if (empty($variants)) {
            // Fallback to single variant from basic fields
            $inventoryQuantity = (int) ($data['inventory_quantity'] ?? 0);
            $variants = [[
                'title' => 'Default Title',
                'price' => $data['price'] ?? '0.00',
                'inventoryQuantity' => $inventoryQuantity,
            ]];
        }

        // Build Shopify variants array
        $shopifyVariants = [];
        foreach ($variants as $variant) {
            $inventoryQty = (int) ($variant['inventoryQuantity'] ?? 0);
            $shopifyVariant = [
                'price' => $variant['price'] ?? '0.00',
                'inventory_management' => $inventoryQty > 0 ? 'shopify' : null,
                'inventory_policy' => 'deny',
                'inventory_quantity' => $inventoryQty,
            ];

            // Add optional fields
            if (!empty($variant['sku'])) {
                $shopifyVariant['sku'] = $variant['sku'];
            }
            if (!empty($variant['compareAtPrice'])) {
                $shopifyVariant['compare_at_price'] = $variant['compareAtPrice'];
            }
            if (!empty($variant['weight'])) {
                $shopifyVariant['weight'] = $variant['weight'];
                $shopifyVariant['weight_unit'] = 'kg';
            }
            if (!empty($variant['barcode'])) {
                $shopifyVariant['barcode'] = $variant['barcode'];
            }
            if (!empty($variant['option1'])) {
                $shopifyVariant['option1'] = $variant['option1'];
            }
            if (!empty($variant['option2'])) {
                $shopifyVariant['option2'] = $variant['option2'];
            }
            if (!empty($variant['option3'])) {
                $shopifyVariant['option3'] = $variant['option3'];
            }

            $shopifyVariants[] = $shopifyVariant;
        }

        // Build product options
        $productOptions = [];
        if (!empty($data['options'])) {
            foreach ($data['options'] as $option) {
                if (!empty($option['name']) && !empty($option['values'])) {
                    $productOptions[] = [
                        'name' => $option['name'],
                        'values' => array_filter($option['values']) // Remove empty values
                    ];
                }
            }
        }

        $payload = [
            'product' => [
                'title' => $data['title'],
                'body_html' => $data['body_html'] ?? '',
                'vendor' => $data['vendor'] ?? 'Default Vendor',
                'product_type' => $data['product_type'] ?? 'General',
                'tags' => $data['tags'] ?? '',
                'status' => $data['status'] ?? 'draft',
                'variants' => $shopifyVariants,
            ]
        ];

        // Add options if they exist
        if (!empty($productOptions)) {
            $payload['product']['options'] = $productOptions;
        }

        // Optional image
        if (!empty($data['image_url'])) {
            $payload['product']['images'] = [
                ['src' => $data['image_url']]
            ];
        }

        // Call Shopify API
        $response = Http::withHeaders([
            'Content-Type' => 'application/json',
            'X-Shopify-Access-Token' => $store->access_token,
        ])->post($url, $payload);

        if (!$response->successful()) {
            $errorMessage = 'Failed to create product in Shopify';
            $responseData = $response->json();

            if (isset($responseData['errors'])) {
                $errors = $responseData['errors'];
                if (is_array($errors)) {
                    $errorMessage .= ': ' . implode(', ', array_map(function($field, $messages) {
                        return $field . ' ' . implode(', ', (array)$messages);
                    }, array_keys($errors), $errors));
                }
            }

            return back()->withErrors(['error' => $errorMessage]);
        }

        // Extract response product
        $product = $response->json('product');

        EntityFlag::recordSyncState(EntityFlag::PRODUCT, $product['id']);

        // Set inventory levels for all variants
        if (!empty($product['variants'])) {
            foreach ($product['variants'] as $index => $createdVariant) {
                $originalVariant = $variants[$index] ?? null;
                if ($originalVariant) {
                    $inventoryQty = (int) ($originalVariant['inventoryQuantity'] ?? 0);
                    if ($inventoryQty > 0) {
                        try {
                            $inventoryService->updateVariantInventory($store, $createdVariant['id'], $inventoryQty);
                        } catch (\Exception $e) {
                            // Log the error but don't fail the product creation
                            logger()->error('Failed to set initial inventory for variant ' . $createdVariant['id'], [
                                'error' => $e->getMessage(),
                                'variant_id' => $createdVariant['id'],
                                'quantity' => $inventoryQty,
                                'product_id' => $product['id'],
                            ]);
                        }
                    }
                }
            }
        }

        return redirect()->route('products')->with('success', 'Product created successfully!');
    }

    public function edit($id)
    {
        return Inertia::render('admin/edit-product', ['productId' => $id]);
    }

    public function update(Request $request, $id, ShopifyInventoryService $inventoryService, ShopifyImageService $imageService)
    {
        $shopUrls = $this->storeContextService->storeUrls();

        $localProduct = ShopifyProduct::with(['store'])->whereIn('shop_url', $shopUrls)->findOrFail($id);

        // Validate input
        \Log::info('here we are');
        // dd($request->all());
        $data = $request->validate([
            'title' => 'required|string',
            'body_html' => 'nullable|string',
            'vendor' => 'nullable|string',
            'product_type' => 'nullable|string',
            'price' => 'nullable|numeric',
            'tags' => 'nullable|string',
            'status' => 'nullable|in:active,draft,archived',
            'image_url' => 'nullable|url',
            'inventory_quantity' => 'nullable|integer',
            'images' => 'nullable|array',
        ]);

        $store = $localProduct->store;
        $url = "https://{$store->shop_url}/admin/api/2024-04/products/{$localProduct->product_id}.json";

        // Build payload for Shopify API
        $productData = [
            'id' => (int) $localProduct->product_id,
            'title' => $data['title'],
            'body_html' => $data['body_html'] ?? '',
            'vendor' => $data['vendor'] ?? 'Default Vendor',
            'product_type' => $data['product_type'] ?? 'General',
            'tags' => $data['tags'] ?? '',
            'status' => $data['status'] ?? 'draft',
        ];

        $inventoryQuantity = isset($data['inventory_quantity']) ? (int) $data['inventory_quantity'] : null;
        $shouldManageInventory = $inventoryQuantity !== null && $inventoryQuantity > 0;

        // Handle variants (price and inventory management)
        if (isset($data['price']) || $inventoryQuantity !== null) {
            $productData['variants'] = [
                [
                    'price' => $data['price'] ?? $localProduct->price ?? '0.00',
                    'inventory_management' => $shouldManageInventory ? 'shopify' : null,
                    'inventory_policy' => 'deny',
                ]
            ];
        }

        // Handle images
        if (isset($data['image_url']) && !empty($data['image_url'])) {
            $productData['images'] = [
                ['src' => $data['image_url']]
            ];
        }

        // Call Shopify API to update the product
        $response = Http::withHeaders([
            'Content-Type' => 'application/json',
            'X-Shopify-Access-Token' => $store->access_token,
        ])->put($url, ['product' => $productData]);

        if (!$response->successful()) {
            $errorMessage = 'Failed to update product in Shopify';
            $responseData = $response->json();

            if (isset($responseData['errors'])) {
                $errors = $responseData['errors'];
                if (is_array($errors)) {
                    $errorMessage .= ': ' . implode(', ', array_map(function($field, $messages) {
                        return $field . ' ' . implode(', ', (array)$messages);
                    }, array_keys($errors), $errors));
                }
            }

            return back()->withErrors(['error' => $errorMessage]);
        }

        // Extract updated product from response
        $updatedProduct = $response->json('product');

        // Update inventory level if specified
        if ($inventoryQuantity !== null && !empty($updatedProduct['variants'])) {
            try {
                $variantId = $updatedProduct['variants'][0]['id'];
                if ($inventoryQuantity > 0) {
                    $inventoryService->updateVariantInventory($store, $variantId, $inventoryQuantity);
                }
            } catch (\Exception $e) {
                // Log the error but don't fail the product update
                logger()->error('Failed to update inventory for product ' . $updatedProduct['id'], [
                    'error' => $e->getMessage(),
                    'variant_id' => $variantId ?? null,
                    'quantity' => $inventoryQuantity,
                ]);
            }
        }

        // Handle image uploads and deletions if provided
        if (isset($data['images']) && is_array($data['images'])) {
            try {
                $imageData = [];
                $imagesToDelete = [];

                // Process images from the frontend
                foreach ($data['images'] as $imageInfo) {
                    // Handle images marked for deletion
                    if (isset($imageInfo['isDeleted']) && $imageInfo['isDeleted'] && isset($imageInfo['id'])) {
                        $imagesToDelete[] = $imageInfo['id'];
                        continue;
                    }

                    // Skip existing images that are not new or deleted
                    if (isset($imageInfo['id']) && !isset($imageInfo['isNew'])) {
                        continue;
                    }

                    // Handle new URL-based images
                    if (isset($imageInfo['url']) && !empty($imageInfo['url'])) {
                        $imageData[] = [
                            'url' => $imageInfo['url'],
                            'alt' => $imageInfo['alt'] ?? '',
                        ];
                    }
                }

                // Delete images marked for deletion
                foreach ($imagesToDelete as $imageId) {
                    try {
                        $imageService->deleteProductImage($updatedProduct['id'], $imageId);
                    } catch (\Exception $e) {
                        logger()->error('Failed to delete image ' . $imageId . ' for product ' . $updatedProduct['id'], [
                            'error' => $e->getMessage(),
                            'image_id' => $imageId,
                            'product_id' => $updatedProduct['id'],
                        ]);
                    }
                }

                // Upload new images to Shopify
                if (!empty($imageData)) {
                    $imageService->uploadProductImages($updatedProduct['id'], $imageData);
                }

            } catch (\Exception $e) {
                // Log the error but don't fail the product update
                logger()->error('Failed to process images for product ' . $updatedProduct['id'], [
                    'error' => $e->getMessage(),
                    'product_id' => $updatedProduct['id'],
                ]);
            }
        }

        // Update local database
        $localProduct->update([
            'title' => $updatedProduct['title'],
            'description' => $updatedProduct['body_html'] ?? null,
            'vendor' => $updatedProduct['vendor'] ?? null,
            'product_type' => $updatedProduct['product_type'] ?? null,
            'status' => $updatedProduct['status'],
            'price' => optional($updatedProduct['variants'][0])['price'] ?? null,
            'image_url' => optional($updatedProduct['image'])['src'] ?? null,
            'inventory_quantity' => $inventoryQuantity ?? $localProduct->inventory_quantity,
            'tags' => $updatedProduct['tags'] ?? null,
            'variants_count' => count($updatedProduct['variants']),
            'updated_at_shopify' => $updatedProduct['updated_at'],
            'raw_data' => $updatedProduct,
        ]);

        return redirect()->route('products')->with('success', 'Product updated successfully!');
    }

    /**
     * Upload images to a product
     */
    public function uploadImages($productId, Request $request, ShopifyImageService $imageService)
    {
        $request->validate([
            'images' => 'required|array',
            'images.*' => 'image|max:10240', // 10MB max per image
        ]);

        try {
            $imageData = [];

            // Process uploaded files
            if ($request->hasFile('images')) {
                foreach ($request->file('images') as $file) {
                    $imageData[] = [
                        'file' => $file,
                        'alt' => $request->input('alt', ''),
                    ];
                }
            }

            $uploadedImages = $imageService->uploadProductImages($productId, $imageData);

            return response()->json([
                'success' => true,
                'message' => count($uploadedImages) . ' images uploaded successfully',
                'images' => $uploadedImages
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to upload images',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get all images for a product
     */
    public function getImages($productId, ShopifyImageService $imageService)
    {
        try {
            logger()->info('🔍 ProductController getImages called', [
                'received_product_id' => $productId
            ]);

            // Check if we need to convert local ID to Shopify ID
            $shopUrls = $this->storeContextService->storeUrls();

            $localProduct = ShopifyProduct::whereIn('shop_url', $shopUrls)->findOrFail($productId);


            $shopifyProductId = $productId; // Default to the received ID

            if ($localProduct) {
                // Use the Shopify product_id from our local record
                $shopifyProductId = $localProduct->product_id;
                logger()->info('🔍 Found local product, using Shopify ID', [
                    'local_id' => $productId,
                    'shopify_product_id' => $shopifyProductId,
                    'product_title' => $localProduct->title
                ]);
            } else {
                logger()->info('🔍 No local product found, using ID as-is', [
                    'product_id' => $productId
                ]);
            }

            $images = $imageService->getProductImages($shopifyProductId);

            logger()->info('🔍 Images retrieved from service', [
                'image_count' => count($images),
                'images' => $images
            ]);

            return response()->json([
                'success' => true,
                'images' => $images
            ]);

        } catch (\Exception $e) {
            logger()->error('🔍 Error in getImages', [
                'product_id' => $productId,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'error' => 'Failed to fetch images',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Delete an image from a product
     */
    public function deleteImage($productId, $imageId, ShopifyImageService $imageService)
    {
        try {
            $imageService->deleteProductImage($productId, $imageId);

            return response()->json([
                'success' => true,
                'message' => 'Image deleted successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to delete image',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update image details
     */
    public function updateImage($productId, $imageId, Request $request, ShopifyImageService $imageService)
    {
        $request->validate([
            'alt' => 'string|max:255',
        ]);

        try {
            $updatedImage = $imageService->updateProductImage($productId, $imageId, $request->only('alt'));

            return response()->json([
                'success' => true,
                'message' => 'Image updated successfully',
                'image' => $updatedImage
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to update image',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    public function downloadSample()
    {
        $file = storage_path('app/public/samples/products.csv');

        return response()->download($file, 'products-sample.csv');
    }

    public function import(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:xlsx,csv,txt|max:5120',
        ]);

        $import = new ProductsImport();
        Excel::import($import, $request->file('file'));

        $total = $import->successCount + $import->failCount;

        return response()->json([
            'import_result' => [
                'total'   => $total,
                'success' => $import->successCount,
                'failed'  => $import->failCount,
                'errors'  => $import->errors,
            ],
        ]);
    }
}
