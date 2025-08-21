<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Customer;
use App\Models\ShopifyStore;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

final class ShopifyCustomerApiService
{
    /**
     * Get customers from Shopify store
     */
    public function getCustomers(ShopifyStore $store, array $params = []): array
    {
        $defaultParams = [
            'limit' => 50,
        ];

        $params = array_merge($defaultParams, $params);

        $response = $this->makeRequest($store, 'GET', 'customers.json', $params);

        if (!$response->successful()) {
            throw new \Exception("Failed to fetch customers: {$response->body()}");
        }

        return $response->json();
    }

    /**
     * Get a specific customer from Shopify
     */
    public function getCustomer(ShopifyStore $store, string $customerId): array
    {
        $response = $this->makeRequest($store, 'GET', "customers/{$customerId}.json");

        if (!$response->successful()) {
            throw new \Exception("Failed to fetch customer: {$response->body()}");
        }

        return $response->json();
    }

    /**
     * Make HTTP request to Shopify API
     */
    private function makeRequest(ShopifyStore $store, string $method, string $endpoint, array $params = []): Response
    {
        $url = "https://{$store->shop_url}/admin/api/2024-04/{$endpoint}";

        $headers = [
            'X-Shopify-Access-Token' => $store->access_token,
            'Content-Type' => 'application/json',
        ];

        return Http::withHeaders($headers)
            ->timeout(30)
            ->retry(3, 1000)
            ->{strtolower($method)}($url, $params);
    }

    /**
     * Sync all customers from Shopify store
     */
    public function syncCustomers(ShopifyStore $store): int
    {
        $customersCount = 0;
        $limit = 50;

        do {
            $response = $this->getCustomers($store, [
                'limit' => $limit
            ]);

            $customers = $response['customers'] ?? [];

            foreach ($customers as $customerData) {
                $customer = Customer::createOrUpdateFromShopify(
                    $customerData,
                    $store->company_id,
                    $store->shop_url
                );

                if ($customer->wasRecentlyCreated) {
                    $customersCount++;
                }
            }

        } while (count($customers) === $limit);

        return $customersCount;
    }

    public function createCustomer(ShopifyStore $store, array $payload): array
    {
        $body = [
            'customer' => array_filter([
                'email'             => $payload['email'] ?? null,
                'phone'             => $payload['phone'] ?? null,
                'first_name'        => $payload['first_name'] ?? null,
                'last_name'         => $payload['last_name'] ?? null,
                'verified_email'    => (bool) ($payload['verified_email'] ?? false),
                'accepts_marketing' => (bool) ($payload['accepts_marketing'] ?? false),
                'addresses'         => $payload['addresses'] ?? null, // array
            ], fn ($v) => $v !== null),
        ];

        $url = "https://{$store->shop_url}/admin/api/2024-04/customers.json";

        $res = Http::withHeaders([
            'X-Shopify-Access-Token' => $store->access_token,
            'Content-Type' => 'application/json',
        ])->post($url, $body);

        if ($res->status() === 422) {
            throw new \RuntimeException("Shopify validation failed: " . $res->body());
        }

        $res->throw();

        return $res->json('customer') ?? [];
    }
}
