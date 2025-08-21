<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Services\ShopifyCustomerApiService;
use App\Services\ShopifyStoreContextService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class ShopifyCustomerController extends Controller
{
    public function __construct(
        private readonly ShopifyCustomerApiService  $customerApiService,
        private readonly ShopifyStoreContextService $storeContextService,
    ){}

    /**
     * Sync customers from Shopify for all stores of the selected company
     */
    public function sync(Request $request): JsonResponse
    {
        if ( ! $this->storeContextService->hasStores() ) {
            return response()->json(['error' => 'No connected Shopify stores found'], 404);
        }

        $stores = $this->storeContextService->stores();

        $syncResults = [];

        foreach ($stores as $store) {
            try {
                $customersCount = $this->customerApiService->syncCustomers($store);

                $syncResults[] = [
                    'shop_url' => $store->shop_url,
                    'status' => 'success',
                    'customers_synced' => $customersCount
                ];
            } catch (\Exception $e) {
                $syncResults[] = [
                    'shop_url' => $store->shop_url,
                    'status' => 'error',
                    'message' => $e->getMessage()
                ];
            }
        }

        return response()->json([
            'message' => 'Customer sync completed',
            'results' => $syncResults
        ]);
    }
}
