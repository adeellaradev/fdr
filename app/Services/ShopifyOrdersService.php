<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class ShopifyOrdersService
{
    protected ?array $storeUrls = null;

    public function getAllOrders($limit = 50, $status = 'any', $sinceId = null)
    {
        $stores = get_user_stores();

        if (blank($stores)) {
            return response()->json(['error' => 'No stores found'], 404);
        }

        $allOrdersByStore = [];
        $failedStores = [];

        foreach ($stores as $store) {
            $params = [
                'status' => $status,
                'limit' => $limit,
            ];

            if ($sinceId) {
                $params['since_id'] = $sinceId;
            }

            try {
                $response = Http::withHeaders([
                    'X-Shopify-Access-Token' => $store->access_token,
                ])->get("https://{$store->shop_url}/admin/api/2024-04/orders.json", $params);

                if ($response->failed()) {

                    logger()->error('Shopify API error', [
                        'shop' => $store->shop_url,
                        'status' => $response->status(),
                        'body' => $response->body()
                    ]);

                    $failedStores[] = $store->shop_url;

                    continue;
                }

                $orders = $response->json()['orders'] ?? [];
                $allOrdersByStore[$store->shop_url] = $orders;

            } catch (\Exception $e) {
                logger()->error('Shopify sync exception', [
                    'shop' => $store->shop_url,
                    'error' => $e->getMessage()
                ]);
                $failedStores[] = $store->shop_url;
            }
        }

        return [$allOrdersByStore, $failedStores];
    }

    public function getOrder($orderId)
    {
        $store = selected_store();

        try {
            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->get("https://{$store->shop_url}/admin/api/2024-04/orders/{$orderId}.json");

            if ($response->failed()) {
                throw new \Exception('Failed to fetch order from Shopify: ' . $response->body());
            }

            return $response->json()['order'] ?? null;

        } catch (\Exception $e) {
            throw new \Exception('Error fetching order: ' . $e->getMessage());
        }
    }

    public function getOrdersByProduct($productId)
    {
        $store = selected_store();

        // Get all orders and filter by product
        $allOrders = $this->getAllOrders(250); // Get more orders for filtering
        $productOrders = [];

        foreach ($allOrders as $order) {
            foreach ($order['line_items'] as $lineItem) {
                if ($lineItem['product_id'] == $productId) {
                    $productOrders[] = $order;
                    break; // Found the product in this order, no need to check other line items
                }
            }
        }

        return $productOrders;
    }

    public function updateOrder($orderId, $updateData)
    {
        $store = selected_store();

        $payload = ['order' => $updateData];

        try {
            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->put("https://{$store->shop_url}/admin/api/2024-04/orders/{$orderId}.json", $payload);

            if ($response->failed()) {
                throw new \Exception('Failed to update order in Shopify: ' . $response->body());
            }

            return $response->json()['order'] ?? null;

        } catch (\Exception $e) {
            throw new \Exception('Error updating order: ' . $e->getMessage());
        }
    }

    public function updateOrderTags($orderId, $tags)
    {
        return $this->updateOrder($orderId, ['tags' => $tags]);
    }

    public function updateOrderNote($orderId, $note)
    {
        return $this->updateOrder($orderId, ['note' => $note]);
    }

    public function markOrderAsPaid($orderId)
    {
        $store = selected_store();

        // Create a payment transaction
        $payload = [
            'transaction' => [
                'kind' => 'capture',
                'status' => 'success',
                'amount' => null, // Will be set to remaining amount
            ]
        ];

        try {
            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->post("https://{$store->shop_url}/admin/api/2024-04/orders/{$orderId}/transactions.json", $payload);

            if ($response->failed()) {
                throw new \Exception('Failed to mark order as paid in Shopify: ' . $response->body());
            }

            return $response->json();

        } catch (\Exception $e) {
            throw new \Exception('Error marking order as paid: ' . $e->getMessage());
        }
    }

    public function fulfillOrder($orderId, $lineItems = null, $trackingNumber = null, $trackingCompany = null)
    {
        $store = selected_store();

        $fulfillmentData = [
            'fulfillment' => [
                'notify_customer' => true,
            ]
        ];

        if ($lineItems) {
            $fulfillmentData['fulfillment']['line_items'] = $lineItems;
        }

        if ($trackingNumber) {
            $fulfillmentData['fulfillment']['tracking_number'] = $trackingNumber;
        }

        if ($trackingCompany) {
            $fulfillmentData['fulfillment']['tracking_company'] = $trackingCompany;
        }

        try {
            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->post("https://{$store->shop_url}/admin/api/2024-04/orders/{$orderId}/fulfillments.json", $fulfillmentData);

            if ($response->failed()) {
                throw new \Exception('Failed to fulfill order in Shopify: ' . $response->body());
            }

            return $response->json();

        } catch (\Exception $e) {
            throw new \Exception('Error fulfilling order: ' . $e->getMessage());
        }
    }

    public function cancelOrder($orderId, $reason = 'other', $refund = false)
    {
        $store = selected_store();

        $payload = [
            'reason' => $reason,
            'refund' => $refund,
        ];

        try {
            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->post("https://{$store->shop_url}/admin/api/2024-04/orders/{$orderId}/cancel.json", $payload);

            if ($response->failed()) {
                throw new \Exception('Failed to cancel order in Shopify: ' . $response->body());
            }

            return $response->json();

        } catch (\Exception $e) {
            throw new \Exception('Error cancelling order: ' . $e->getMessage());
        }
    }

    public function createOrder($orderData)
    {
        $store = selected_store();

        $payload = ['order' => $orderData];

        try {
            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->post("https://{$store->shop_url}/admin/api/2024-04/orders.json", $payload);

            if ($response->failed()) {
                throw new \Exception('Failed to create order in Shopify: ' . $response->body());
            }

            return $response->json()['order'] ?? null;

        } catch (\Exception $e) {
            throw new \Exception('Error creating order: ' . $e->getMessage());
        }
    }

    public function getOrderTransactions($orderId)
    {
        $store = selected_store();

        try {
            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->get("https://{$store->shop_url}/admin/api/2024-04/orders/{$orderId}/transactions.json");

            if ($response->failed()) {
                throw new \Exception('Failed to fetch order transactions from Shopify: ' . $response->body());
            }

            return $response->json()['transactions'] ?? [];

        } catch (\Exception $e) {
            throw new \Exception('Error fetching order transactions: ' . $e->getMessage());
        }
    }

    public function getOrderFulfillments($orderId)
    {
        $store = selected_store();

        try {
            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $store->access_token,
            ])->get("https://{$store->shop_url}/admin/api/2024-04/orders/{$orderId}/fulfillments.json");

            if ($response->failed()) {
                throw new \Exception('Failed to fetch order fulfillments from Shopify: ' . $response->body());
            }

            return $response->json()['fulfillments'] ?? [];

        } catch (\Exception $e) {
            throw new \Exception('Error fetching order fulfillments: ' . $e->getMessage());
        }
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
