<?php

namespace App\Http\Controllers\Api\Webhook;

use App\Http\Controllers\Controller;
use App\Models\ShopifyStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class AppController extends Controller
{
    public function handleAppUninstalled(Request $request): JsonResponse
    {
        $topic = $request->header('X-Shopify-Topic');

        Log::info("inside webhook $topic");

        $hmacHeader = $request->header('X-Shopify-Hmac-Sha256');
        $calculatedHmac = base64_encode(hash_hmac('sha256', $request->getContent(), config('shopify.api_secret'), true));

        if (!hash_equals($hmacHeader, $calculatedHmac)) {
            Log::warning('Shopify webhook HMAC verification failed.');
            return response()->json('Invalid signature', 401);
        }

        $shopDomain = $request->header('X-Shopify-Shop-Domain');

        $this->cleanupAppData($shopDomain);

        logger()->info("App uninstalled for shop: {$shopDomain}");

        return response()->json(['success' => true]);
    }

    private function cleanupAppData($url): void
    {
        $store = ShopifyStore::query()->where('shop_url', $url)->first();

        if ($store) {
            $store->purge();
            $store->delete();
        }
    }
}
