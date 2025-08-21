<?php

namespace App\Http\Controllers;

use App\Models\ShopifyStore;
use App\Services\ShopifyWebhookService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class ShopifyController extends Controller
{
    public function install(Request $request)
    {
        $shop = $request->get('shop');

        $redirectUrl = "https://{$shop}/admin/oauth/authorize?" . http_build_query([
            'client_id' => config('shopify.api_key'),
            'scope' => config('shopify.scopes'),
            'redirect_uri' => config('shopify.redirect_uri'),
            'state' => csrf_token(),
        ]);

        return response()->json([
            'redirect_url' => $redirectUrl,
        ]);
//        return redirect()->away($redirectUrl);
    }
    public function callback(Request $request)
    {
        $shop = $request->get('shop');
        $code = $request->get('code');

        // Exchange code for token
        $response = Http::asForm()->post("https://{$shop}/admin/oauth/access_token", [
            'client_id' => config('shopify.api_key'),
            'client_secret' => config('shopify.api_secret'),
            'code' => $code,
        ]);

        Log::info('Shopify OAuth response', [
            'shop' => $shop,
            'code' => $code,
            'response' => $response->json(),
        ]);
        $accessToken = $response->json()['access_token'];

        $selectedCompany = auth()->user()?->selectedCompany();

        // Save to DB
        ShopifyStore::query()
            ->updateOrCreate(
                [ 'shop_url' => $shop, 'company_id' => $selectedCompany?->id ],
                [ 'access_token' => $accessToken, 'scopes' => config('shopify.scopes'), 'updated_by' => auth()->id() ],
            );

        (new ShopifyWebhookService())->create($accessToken, $shop);

        return redirect('/dashboard')->with('success', 'Shop connected!');
    }

    public function destroy(ShopifyStore $store): JsonResponse
    {
        $response = Http::withHeaders([
            'X-Shopify-Access-Token' => $store->access_token,
            'Content-Type' => 'application/json',
        ])->delete("https://{$store->shop_url}/admin/api/2024-04/api_permissions/current.json");

        if ($response->successful()) {

            $store->purge();

            $store->delete();

            return response()->json(['message' => 'Shop has been uninstalled.']);
        }

        return response()->json(['message' => 'Failed to revoke Shopify access token'], $response->status());
    }
}
