<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\ShopifyOrder;
use App\Services\ShopifyOrdersService;
use App\Models\ShopifyStore;
use Illuminate\Http\JsonResponse;

final class ShopifyOrderController extends Controller
{
    public function __construct(
        private readonly ShopifyOrdersService $ordersService
    ){}

    public function sync($limit = 100): JsonResponse
    {
        list($allOrdersByStore, $failedStores) = $this->ordersService->getAllOrders($limit);

        $ids = [];

        foreach ($allOrdersByStore as $storeUrl => $orders) {

            $store = ShopifyStore::query()->firstWhere('shop_url', $storeUrl);

            foreach ($orders as $order) {
                $ids[] = $this->updateOrCreateOrder($order, $store);
            }

            $this->syncOrders($ids, $store);
        }

        return response()->json(['message' => 'Orders synced successfully']);
    }

    public function updateOrCreateOrder(array $order, ShopifyStore $store): int
    {
        $auditData = extractAuditData($order);

       return ShopifyOrder::query()
            ->updateOrCreate(
                [
                    'order_id' => $order['id'],
                    'shop_url' => $store->shop_url
                ],
               array_merge([
                    'company_id' => $store->company_id,
                    'order_number' => $order['order_number'] ?? null,
                    'name' => $order['name'] ?? null,
                    'email' => $order['email'] ?? null,
                    'financial_status' => $order['financial_status'] ?? null,
                    'fulfillment_status' => $order['fulfillment_status'] ?? '-',
                    'processing_status' => $order['processing_method'] ?? '-',
                    'currency' => $order['currency'] ?? null,
                    'total_price' => $order['total_price'] ?? null,
                    'subtotal_price' => $order['subtotal_price'] ?? null,
                    'total_tax' => $order['total_tax'] ?? null,
                    'total_discounts' => $order['total_discounts'] ?? null,
                    'total_line_items_price' => $order['total_line_items_price'] ?? null,
                    'line_items_count' => count($order['line_items'] ?? []),
                    'total_quantity' => collect($order['line_items'] ?? [])->sum('quantity'),
                    'total_weight' => $order['total_weight'] ?? null,
                    'shipping_method' => $order['shipping_lines'][0]['title'] ?? null,
                    'shipping_address' => json_encode($order['shipping_address'] ?? []),
                    'billing_address' => json_encode($order['billing_address'] ?? []),
                    'tags' => $order['tags'] ?? null,
                    'note' => $order['note'] ?? null,
                    'created_at_shopify' => $order['created_at'] ?? null,
                    'updated_at_shopify' => $order['updated_at'] ?? null,
                    'raw_data' => $order,
                ], $auditData)
            )->id;
    }

    public function syncOrders(array $syncedIds, ShopifyStore $store): void
    {
        ShopifyOrder::where('shop_url', $store->shop_url)
            ->where('company_id', $store->company_id)
            ->whereNotIn('id', $syncedIds)
            ->delete();
    }
}
