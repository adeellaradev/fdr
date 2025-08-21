<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\Webhook;

use App\Http\Controllers\Controller;
use App\Http\Controllers\ShopifyOrderController;
use App\Models\EntityFlag;
use App\Models\ShopifyOrder;
use App\Models\ShopifyStore;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

final class OrderController extends Controller
{
    /**
     * Handle Shopify Order Creation Webhook
     */
    public function handleOrderCreate(Request $request, ShopifyOrderController $shopifyOrderController)
    {
        $order = $request->json()->all();
        $shopDomain = $request->header('X-Shopify-Shop-Domain');

        Log::info("Received Shopify order create webhook", [
            'shop_domain' => $shopDomain,
            'order' => $order,
        ]);

        $store = ShopifyStore::firstWhere('shop_url', $shopDomain);

        if (!$store) {
            Log::warning("Store not found for order create webhook", ['shop_domain' => $shopDomain]);
            return response()->json(['error' => 'Store not found'], 404);
        }

        $entity = EntityFlag::findByCustomerId($order['id']);

        if ($entity) {
            $order['entity'] = [
                'user_id'    => $entity->user_id,
                'is_created' => $entity->is_created,
            ];

            $entity->delete();
        }

        $shopifyOrderController->updateOrCreateOrder($order, $store);

        return response()->json(['message' => 'Order create webhook handled'], 200);
    }

    /**
     * Handle Shopify Order Update Webhook
     */
    public function handleOrderUpdate(Request $request, ShopifyOrderController $shopifyOrderController)
    {
        $order = $request->json()->all();
        $shopDomain = $request->header('X-Shopify-Shop-Domain');

        Log::info("Received Shopify order update webhook", [
            'shop_domain' => $shopDomain,
            'order' => $order,
        ]);

        $store = ShopifyStore::firstWhere('shop_url', $shopDomain);

        if (!$store) {
            Log::warning("Store not found for order update webhook", ['shop_domain' => $shopDomain]);
            return response()->json(['error' => 'Store not found'], 404);
        }

        if (! ShopifyOrder::query()->where('order_id', $order['id'])->exists()) {
            return response()->json(['message' => 'Order does not exists'], 404);
        }

        $entity = EntityFlag::findByCustomerId($order['id']);

        if ($entity) {
            $order['entity'] = [
                'user_id'    => $entity->user_id,
                'is_created' => $entity->is_created,
            ];

            $entity->delete();
        }

        $shopifyOrderController->updateOrCreateOrder($order, $store);

        return response()->json(['message' => 'Order update webhook handled'], 200);
    }

    /**
     * Handle Shopify Order Delete Webhook
     */
    public function handleOrderDelete(Request $request)
    {
        $order = $request->json()->all();
        $shopDomain = $request->header('X-Shopify-Shop-Domain');

        Log::info("Received Shopify order delete webhook", [
            'shop_domain' => $shopDomain,
            'order' => $order,
        ]);

        $companyId = ShopifyStore::where('shop_url', $shopDomain)->value('company_id');

        if (!$companyId) {
            Log::warning("Store not found for order delete webhook", ['shop_domain' => $shopDomain]);
            return response()->json(['error' => 'Store not found'], 404);
        }

        ShopifyOrder::where([
            'company_id' => (int) $companyId,
            'order_id'   => $order['id'],
            'shop_url'   => (string) $shopDomain,
        ])->delete();

        return response()->json(['message' => 'Order delete webhook handled'], 200);
    }
}
