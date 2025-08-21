<?php

namespace App\Http\Controllers\Api\Webhook;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\EntityFlag;
use App\Models\ShopifyStore;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class CustomerController extends Controller
{
    public function handleCustomerCreate(Request $request)
    {
        $topic = $request->header('X-Shopify-Topic');
        $shopDomain = $request->header('X-Shopify-Shop-Domain');

        Log::info("Shopify webhook received: {$topic}", ['shop_domain' => $shopDomain]);

        $hmacHeader = $request->header('X-Shopify-Hmac-Sha256');
        $calculatedHmac = base64_encode(
            hash_hmac('sha256', $request->getContent(), config('shopify.api_secret'), true)
        );

        if (!hash_equals($hmacHeader ?? '', $calculatedHmac)) {
            Log::warning('Shopify webhook HMAC verification failed.', ['topic' => $topic, 'shop_domain' => $shopDomain]);
            return response('Invalid signature', 401);
        }

        $customer = $request->json()->all();

        Log::info('customers/create payload', [
            'shop_domain' => $shopDomain,
            'customer' => json_encode($customer) ?? null,
            'state'       => $customer['state'] ?? null,
        ]);

        $companyId = ShopifyStore::where('shop_url', $shopDomain)->value('company_id');
        if (!$companyId) {
            Log::warning('No ShopifyStore matched webhook domain.', ['shop_domain' => $shopDomain]);
            return response()->noContent(200); // acknowledge to avoid retries
        }

        $entity = EntityFlag::findByCustomerId($customer['id']);

        if ($entity) {
            $customer['entity'] = [
                'user_id'    => $entity->user_id,
                'is_created' => $entity->is_created,
            ];

            $entity->delete();
        }

        try {
            Customer::createOrUpdateFromShopify($customer, (int) $companyId, (string) $shopDomain);
            return response()->noContent(200);
        } catch (\Throwable $e) {
            Log::error('Failed to upsert customer from webhook.', [
                'error'       => $e->getMessage(),
                'customer_id' => $customer['id'] ?? null,
                'shop_domain' => $shopDomain,
            ]);
            return response()->noContent(200);
        }
    }

    public function handleCustomerUpdate(Request $request)
    {
        $topic = $request->header('X-Shopify-Topic');
        $shopDomain = $request->header('X-Shopify-Shop-Domain');

        // HMAC verification (same as above)
        $hmacHeader = $request->header('X-Shopify-Hmac-Sha256');
        $calculatedHmac = base64_encode(
            hash_hmac('sha256', $request->getContent(), config('shopify.api_secret'), true)
        );
        if (!hash_equals($hmacHeader ?? '', $calculatedHmac)) {
            return response('Invalid signature', 401);
        }

        $customer = $request->json()->all();
        $companyId = ShopifyStore::where('shop_url', $shopDomain)->value('company_id');
        if (!$companyId) return response()->noContent(200);

        try {
            Customer::createOrUpdateFromShopify($customer, (int) $companyId, (string) $shopDomain);
            return response()->noContent(200);
        } catch (\Throwable $e) {
            Log::error('customers/update upsert failed', ['error' => $e->getMessage()]);
            return response()->noContent(200);
        }
    }

    public function handleCustomerDelete(Request $request)
    {
        $topic = $request->header('X-Shopify-Topic');
        $shopDomain = $request->header('X-Shopify-Shop-Domain');

        $hmacHeader = $request->header('X-Shopify-Hmac-Sha256');
        $calculatedHmac = base64_encode(
            hash_hmac('sha256', $request->getContent(), config('shopify.api_secret'), true)
        );

        if (!hash_equals($hmacHeader ?? '', $calculatedHmac)) {
            Log::warning('Shopify webhook HMAC verification failed.', [
                'topic' => $topic,
                'shop_domain' => $shopDomain,
            ]);
            return response('Invalid signature', 401);
        }

        $payload = $request->json()->all();
        $customerId = (string)($payload['id'] ?? '');

        if ($customerId === '') {
            Log::warning('customers/delete webhook missing customer id', [
                'shop_domain' => $shopDomain,
            ]);
            return response()->noContent(200);
        }

        $companyId = ShopifyStore::where('shop_url', $shopDomain)->value('company_id');

        if (!$companyId) {
            Log::warning('No ShopifyStore matched webhook domain on delete.', [
                'shop_domain' => $shopDomain,
                'customer_id' => $customerId,
            ]);
            return response()->noContent(200);
        }

        try {
            Customer::where([
                'company_id'  => (int) $companyId,
                'customer_id' => $customerId,
                'shop_url'    => (string) $shopDomain,
            ])->delete();

            Log::info('Customer deleted via webhook', [
                'shop_domain' => $shopDomain,
                'company_id'  => $companyId,
                'customer_id' => $customerId,
            ]);

            return response()->noContent(200);
        } catch (\Throwable $e) {
            Log::error('customers/delete failed', [
                'error'       => $e->getMessage(),
                'shop_domain' => $shopDomain,
                'company_id'  => $companyId,
                'customer_id' => $customerId,
            ]);

            return response()->noContent(200);
        }
    }
}
