<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

final class ShopifyWebhookService
{
    private array $webhooks = [
        'products/create',
        'products/update',
        'products/delete',
        'orders/create',
        'orders/updated',
        'orders/delete',
        'inventory_levels/update',
        'customers/create',
        'customers/update',
        'customers/delete',
        'app/uninstalled'
    ];

    public function create(string $accessToken, string $shop): void
    {
        $url = config('app.url');
        foreach ($this->webhooks as $webhook) {
            $address = "{$url}/api/webhooks/shopify/{$webhook}";
            // get the route by route name from api.php

            $response = Http::withHeaders([
                'X-Shopify-Access-Token' => $accessToken,
                'Content-Type' => 'application/json',
            ])->post("https://{$shop}/admin/api/2024-04/webhooks.json", [
                'webhook' => [
                    'topic' => $webhook,
                    'address' => $address,
                    'format' => 'json',
                ],
            ]);

            Log::info("Shopify Webhook '{$webhook}' Create Response", [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);
        }
    }
}
