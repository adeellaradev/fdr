<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\Webhook;

use App\Http\Controllers\Controller;
use App\Http\Controllers\ShopifyProductController;
use App\Models\EntityFlag;
use App\Models\ShopifyProduct;
use App\Models\ShopifyStore;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

final class ProductController extends Controller
{
    public function handleProduct(Request $request, ShopifyProductController $shopifyProductController)
    {
        $topic = $request->header('X-Shopify-Topic');

        Log::info("inside webhook $topic");
        $hmacHeader = $request->header('X-Shopify-Hmac-Sha256');
        $calculatedHmac = base64_encode(hash_hmac('sha256', $request->getContent(), config('shopify.api_secret'), true));

        // Verify the webhook
        if (!hash_equals($hmacHeader, $calculatedHmac)) {
            Log::warning('Shopify webhook HMAC verification failed.');
            return response('Invalid signature', 401);
        }

        $product = $request->json()->all();

        Log::info("Received Shopify product $topic webhook", [
            'response' => $request->all(),
            'product_id' => $product['id'],
            'title' => $product['title'],
            'shop_domain' => $request->header('X-Shopify-Shop-Domain'),
        ]);

        $shopDomain = $request->header('X-Shopify-Shop-Domain');

        $store = ShopifyStore::firstWhere('shop_url', $shopDomain);

        if (! ShopifyProduct::query()->where('product_id', $product['id'])->exists() && $topic === 'products/update') {
            return response()->json(['message' => 'Product does not exists'], 404);
        }

        $entity = EntityFlag::findByProductId($product['id']);

        if ($entity) {
            $product['entity'] = [
                'user_id'    => $entity->user_id,
                'is_created' => (bool) $entity->is_created,
            ];

            $entity->delete();
        }

        $shopifyProductController->updateOrCreateProduct($product, $store);

        return response('Webhook received', 200);
    }

    public function handleProductDelete(Request $request)
    {
        $hmacHeader = $request->header('X-Shopify-Hmac-Sha256');
        $calculatedHmac = base64_encode(hash_hmac('sha256', $request->getContent(), config('shopify.api_secret'), true));

        if (!hash_equals($hmacHeader, $calculatedHmac)) {
            Log::warning('Invalid Shopify product delete webhook HMAC.');
            return response('Unauthorized', 401);
        }

        $product = $request->json()->all();
        $shopDomain = $request->header('X-Shopify-Shop-Domain');

        Log::info('Received Shopify product delete webhook', [
            'shop' => $shopDomain,
            'product_id' => $product['id'],
        ]);

        $companyId = ShopifyStore::where('shop_url', $shopDomain)->value('company_id');

        if (!$companyId) {
            Log::warning("Store not found for product delete webhook", ['shop_domain' => $shopDomain]);
            return response()->json(['error' => 'Store not found'], 404);
        }

        ShopifyProduct::where([
            'company_id' => (int) $companyId,
            'product_id' => $product['id'],
            'shop_url' => (string) $shopDomain,
        ])->delete();

        return response('Product deleted', 200);
    }
}
