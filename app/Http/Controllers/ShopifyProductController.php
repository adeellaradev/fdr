<?php

namespace App\Http\Controllers;

use App\Models\ShopifyProduct;
use App\Models\ShopifyStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Illuminate\Http\Request;

class ShopifyProductController extends Controller
{
    protected ?array $storeUrls = null;

    public function index()
    {
        $stores = get_user_stores();

        if (blank($stores)) {
            return response()->json(['error' => 'No stores found'], 404);
        }

        $synced = [];
        $failed = [];

        foreach ($stores as $store) {
            try {
                $response = Http::withHeaders([
                    'X-Shopify-Access-Token' => $store->access_token,
                ])->get("https://{$store->shop_url}/admin/api/2024-04/products.json");

                if ($response->successful()) {
                    $products = $response->json('products') ?? [];

                    $ids = [];

                    foreach ($products as $product) {
                        $ids[] = $this->updateOrCreateProduct($product, $store);
                    }

                    $this->syncProducts($ids, $store);

                    $synced[] = $store->shop_url;
                } else {
                    logger()->error('Shopify API error', [
                        'shop' => $store->shop_url,
                        'status' => $response->status(),
                        'body' => $response->body()
                    ]);

                    $failed[] = [
                        'shop_url' => $store->shop_url,
                        'status' => $response->status(),
                        'message' => $response->body()
                    ];
                }
            } catch (\Throwable $e) {
                logger()->error('Shopify sync exception', [
                    'shop' => $store->shop_url,
                    'error' => $e->getMessage()
                ]);

                $failed[] = [
                    'shop_url' => $store->shop_url,
                    'error' => $e->getMessage()
                ];
            }
        }

        return response()->json([
            'synced_stores' => $synced,
            'failed_stores' => $failed,
            'message' => 'Sync completed with partial results if any failures occurred.'
        ]);
    }


    public function updateOrCreateProduct(array $product, ShopifyStore $store): int
    {
        $auditData = extractAuditData($product);

        return ShopifyProduct::updateOrCreate(
            [
                'product_id' => $product['id'],
                'shop_url'   => $store->shop_url,
            ],
            array_merge([
                'company_id'         => $store->company_id,
                'title'              => $product['title'],
                'description'        => $product['body_html'] ?? null,
                'vendor'             => $product['vendor'] ?? null,
                'product_type'       => $product['product_type'] ?? null,
                'handle'             => $product['handle'],
                'status'             => $product['status'],
                'price'              => $product['variants'][0]['price'] ?? null,
                'image_url'          => $product['image']['src'] ?? null,
                'inventory_quantity' => collect($product['variants'])->sum('inventory_quantity'),
                'tags'               => $product['tags'] ?? null,
                'variants_count'     => count($product['variants']),
                'created_at_shopify' => $product['created_at'],
                'updated_at_shopify' => $product['updated_at'],
                'raw_data'           => $product,
            ], $auditData)
        )->id;
    }

    public function syncProducts(array $syncedIds, ShopifyStore $store): void
    {
        ShopifyProduct::where('shop_url', $store->shop_url)
            ->where('user_id', $store->user_id)
            ->whereNotIn('id', $syncedIds)
            ->delete();
    }

    public function pushProductToShopify(Request $request)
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
            'image_url' => 'nullable|url',
            'inventory_quantity' => 'nullable|integer',
        ]);

        $userId = Auth::id();

        // Get selected store
        $this->getStores();

        if (empty($this->storeUrls())) {
            return $this->responseNotFound();
        }

        $product = ShopifyProduct::with(['store'])->whereIn('shop_url', $this->storeUrls())->firstWhere('product_id', $productId);

        $store = $product->store;

        $shop = $store->shop_url;

        $url = "https://{$shop}/admin/api/2024-04/products.json";

        // Prepare the Shopify API payload
        $payload = [
            'product' => [
                'title' => $data['title'],
                'body_html' => $data['body_html'] ?? '',
                'vendor' => $data['vendor'] ?? 'Default Vendor',
                'product_type' => $data['product_type'] ?? 'General',
                'tags' => $data['tags'] ?? '',
                'status' => $data['status'] ?? 'draft',
                'variants' => [
                    [
                        'price' => $data['price'] ?? '0.00',
                        'inventory_quantity' => $data['inventory_quantity'] ?? 0,
                    ]
                ],
            ]
        ];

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
            return response()->json([
                'message' => 'Failed to push product to Shopify',
                'error' => $response->json()
            ], $response->status());
        }

        // Extract response product
        $product = $response->json('product');

        // Save to local DB
        $this->updateOrCreateProduct($product, $store);

        return response()->json([
            'message' => 'Product successfully pushed to Shopify',
            'shopify_product_id' => $product['id']
        ]);
    }

    public function updateShopifyProduct(Request $request, $productId)
    {
        $data = $request->validate([
            'title' => 'sometimes|string',
            'body_html' => 'sometimes|string|nullable',
            'vendor' => 'sometimes|string|nullable',
            'product_type' => 'sometimes|string|nullable',
            'price' => 'sometimes|numeric|nullable',
            'status' => 'sometimes|in:active,draft,archived',
            'tags' => 'sometimes|string|nullable',
            'image_url' => 'sometimes|url|nullable',
            'inventory_quantity' => 'sometimes|integer|nullable',
        ]);

        $userId = Auth::id();

        $this->getStores();

        if (empty($this->storeUrls())) {
            return $this->responseNotFound();
        }

        $product = ShopifyProduct::with(['store'])->whereIn('shop_url', $this->storeUrls())->firstWhere('product_id', $productId);

        $store = $product->store;

        $url = "https://{$store->shop_url}/admin/api/2024-04/products/{$productId}.json";

        // Build payload
        $productData = array_merge(['id' => (int)$productId], $data);

        if (isset($data['price']) || isset($data['inventory_quantity'])) {
            $productData['variants'] = [
                [
                    'price' => $data['price'] ?? null,
                    'inventory_quantity' => $data['inventory_quantity'] ?? null,
                ]
            ];
        }

        if (isset($data['image_url'])) {
            $productData['images'] = [
                ['src' => $data['image_url']]
            ];
        }

        // Make API request
        $response = Http::withHeaders([
            'Content-Type' => 'application/json',
            'X-Shopify-Access-Token' => $store->access_token,
        ])->put($url, ['product' => $productData]);

        if (!$response->successful()) {
            return response()->json([
                'message' => 'Failed to update product on Shopify',
                'error' => $response->json()
            ], $response->status());
        }

        $updatedProduct = $response->json('product');

        // Optionally update local DB
        ShopifyProduct::updateOrCreate(
            ['product_id' => $productId, 'shop_url' => $store->shop_url],
            [
                'user_id' => $userId,
                'shop_url' => $store->shop_url,
                'title' => $updatedProduct['title'],
                'description' => $updatedProduct['body_html'] ?? null,
                'vendor' => $updatedProduct['vendor'] ?? null,
                'product_type' => $updatedProduct['product_type'] ?? null,
                'handle' => $updatedProduct['handle'],
                'status' => $updatedProduct['status'],
                'price' => optional($updatedProduct['variants'][0])['price'] ?? null,
                'image_url' => optional($updatedProduct['image'])['src'] ?? null,
                'inventory_quantity' => collect($updatedProduct['variants'])->sum('inventory_quantity'),
                'tags' => $updatedProduct['tags'] ?? null,
                'variants_count' => count($updatedProduct['variants']),
                'created_at_shopify' => $updatedProduct['created_at'],
                'updated_at_shopify' => $updatedProduct['updated_at'],
                'raw_data' => $updatedProduct,
                'updated_by' => auth()->id()
            ]
        );

        return response()->json([
            'message' => 'Product successfully updated on Shopify',
            'shopify_product_id' => $updatedProduct['id']
        ]);
    }

    public function getStores(): static
    {
        $this->storeUrls = get_user_store_urls();

        return $this;
    }

    public function storeUrls(): ?array
    {
        return $this->storeUrls;
    }

    public function responseNotFound(string $message = 'No connected Shopify stores found.'): JsonResponse
    {
        return response()->json([
            'status' => 404,
            'error' => $message,
        ], 404);
    }

}
