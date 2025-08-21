<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\EntityFlag;
use App\Services\ShopifyStoreContextService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Models\ShopifyOrder;
use App\Models\ShopifyProduct;
use App\Services\ShopifyOrdersService;

class OrderController extends Controller
{
    public function __construct(
       private readonly ShopifyStoreContextService  $storeContextService
    ){}

    public function index(): JsonResponse
    {
        $shopUrls = $this->storeContextService->storeUrls();

        $orders = ShopifyOrder::query()
            ->with(['user'])
            ->whereIn('shop_url', $shopUrls)
            ->byFilters()
            ->paginate();

        $statusCounts = $this->getOrderStatuses($shopUrls);

        return response()->json([
            'data' => $orders,
            'status_counts' => $statusCounts
        ]);
    }

    public function show($orderId, ShopifyOrdersService $ordersService)
    {
        try {
            // Get detailed order from Shopify
            $shopifyOrder = $ordersService->getOrder($orderId);

            // Get transactions and fulfillments
            $transactions = $ordersService->getOrderTransactions($orderId);
            $fulfillments = $ordersService->getOrderFulfillments($orderId);

            return response()->json([
                'order' => $shopifyOrder,
                'transactions' => $transactions,
                'fulfillments' => $fulfillments
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to fetch order details',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    public function getOrdersByProduct($productId, ShopifyOrdersService $ordersService)
    {
        try {

            $store = $this->storeContextService->findStoreByProduct($productId);

            $product = ShopifyProduct::where('shop_url', $store->shop_url)->findOrFail($productId);

            // Get orders from Shopify that contain this product
            $shopifyOrders = $ordersService->getOrdersByProduct($product->product_id);

            return response()->json([
                'orders' => $shopifyOrders,
                'product' => $product,
                'count' => count($shopifyOrders)
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to fetch product orders',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    public function update($orderId, Request $request, ShopifyOrdersService $ordersService)
    {
        try {
            $request->validate([
                'tags' => 'nullable|string',
                'note' => 'nullable|string',
            ]);

            $updateData = [];

            if ($request->has('tags')) {
                $updateData['tags'] = $request->tags;
            }

            if ($request->has('note')) {
                $updateData['note'] = $request->note;
            }

            $updatedOrder = $ordersService->updateOrder($orderId, $updateData);

            EntityFlag::recordSyncState(EntityFlag::ORDER, (string) $updatedOrder['id'], false);

            return response()->json([
                'success' => true,
                'message' => 'Order updated successfully',
                'order' => $updatedOrder
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to update order',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    public function fulfillOrder($orderId, Request $request, ShopifyOrdersService $ordersService)
    {
        try {
            $request->validate([
                'line_items' => 'nullable|array',
                'tracking_number' => 'nullable|string',
                'tracking_company' => 'nullable|string',
            ]);

            $result = $ordersService->fulfillOrder(
                $orderId,
                $request->line_items,
                $request->tracking_number,
                $request->tracking_company
            );

            EntityFlag::recordSyncState(EntityFlag::ORDER, (string) $orderId, false);

            return response()->json([
                'success' => true,
                'message' => 'Order fulfilled successfully',
                'fulfillment' => $result
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to fulfill order',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    public function markAsPaid($orderId, ShopifyOrdersService $ordersService)
    {
        try {
            $result = $ordersService->markOrderAsPaid($orderId);

            EntityFlag::recordSyncState(EntityFlag::ORDER, (string) $orderId, false);

            return response()->json([
                'success' => true,
                'message' => 'Order marked as paid successfully',
                'transaction' => $result
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to mark order as paid',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    public function cancelOrder($orderId, Request $request, ShopifyOrdersService $ordersService)
    {
        try {
            $request->validate([
                'reason' => 'nullable|string|in:customer,fraud,inventory,declined,other',
                'refund' => 'nullable|boolean',
            ]);

            $result = $ordersService->cancelOrder(
                $orderId,
                $request->reason ?? 'other',
                $request->refund ?? false
            );

            EntityFlag::recordSyncState(EntityFlag::ORDER, (string) $orderId, false);

            return response()->json([
                'success' => true,
                'message' => 'Order cancelled successfully',
                'data' => $result
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to cancel order',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    public function create(Request $request, ShopifyOrdersService $ordersService)
    {
        try {
            $request->validate([
                'line_items' => 'required|array',
                'line_items.*.variant_id' => 'required|integer',
                'line_items.*.quantity' => 'required|integer|min:1',
                'customer' => 'nullable|array',
                'shipping_address' => 'nullable|array',
                'billing_address' => 'nullable|array',
            ]);

            $orderData = [
                'line_items' => $request->line_items,
                'financial_status' => 'pending',
                'send_receipt' => true,
            ];

            if ($request->customer) {
                $orderData['customer'] = $request->customer;
            }

            if ($request->shipping_address) {
                $orderData['shipping_address'] = $request->shipping_address;
            }

            if ($request->billing_address) {
                $orderData['billing_address'] = $request->billing_address;
            }

            $newOrder = $ordersService->createOrder($orderData);

            EntityFlag::recordSyncState(EntityFlag::ORDER, (string) $newOrder['id']);

            return response()->json([
                'success' => true,
                'message' => 'Order created successfully',
                'order' => $newOrder
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Failed to create order',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    private function getOrderStatuses(array $shopUrls)
    {
        return ShopifyOrder::query()
            ->whereIn('shop_url', $shopUrls)
            ->selectRaw('
                    COUNT(*) as all_count,
                    SUM(CASE WHEN fulfillment_status IS NULL OR fulfillment_status = "unfulfilled" THEN 1 ELSE 0 END) as unfulfilled,
                    SUM(CASE WHEN financial_status != "paid" THEN 1 ELSE 0 END) as unpaid,
                    SUM(CASE
                            WHEN json_extract(raw_data, "$.cancelled_at") IS NULL
                                 AND (financial_status != "paid" OR fulfillment_status IS NULL OR fulfillment_status = "unfulfilled")
                            THEN 1
                            ELSE 0
                        END) as open,
                    SUM(CASE
                            WHEN json_extract(raw_data, "$.cancelled_at") IS NOT NULL
                                 OR financial_status = "refunded"
                            THEN 1
                            ELSE 0
                        END) as archived
    ')
            ->first();

    }
}
