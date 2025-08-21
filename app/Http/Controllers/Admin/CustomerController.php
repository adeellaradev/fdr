<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCustomerRequest;
use App\Models\Customer;
use App\Models\EntityFlag;
use App\Models\ShopifyOrder;
use App\Models\ShopifyStore;
use App\Models\User;
use App\Services\ShopifyCustomerApiService;
use App\Services\ShopifyStoreContextService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class CustomerController extends Controller
{
    public function __construct(
        private readonly ShopifyStoreContextService $storeContextService
    ) {}

    /**
     * Get all customers for the authenticated user's selected company
     */
    public function index(Request $request): JsonResponse
    {
        $shopUrls = $this->storeContextService->storeUrls();

        $customers = Customer::query()->byFilters()->whereIn('shop_url', $shopUrls)->paginate();

        return response()->json($customers);
    }

    /**
     * Get a specific customer by ID
     */
    public function show(Request $request, string $customerId): JsonResponse
    {
        $user = $request->user();
        $selectedCompany = $user->selectedCompany();

        if (!$selectedCompany) {
            return response()->json(['message' => 'No active company found.'], 404);
        }

        $customer = Customer::where('company_id', $selectedCompany->id)
            ->where('shopify_customer_id', $customerId)
            ->first();

        if (!$customer) {
            return response()->json(['message' => 'Customer not found.'], 404);
        }

        return response()->json(['data' => $customer]);
    }

    /**
     * Get orders for a specific customer
     */
    public function getCustomerOrders(Request $request, string $customerId): JsonResponse
    {
        $user = $request->user();
        $selectedCompany = $user->selectedCompany();

        if (!$selectedCompany) {
            return response()->json(['message' => 'No active company found.'], 404);
        }

        $customer = Customer::where('company_id', $selectedCompany->id)
            ->where('shopify_customer_id', $customerId)
            ->first();

        if (!$customer) {
            return response()->json(['message' => 'Customer not found.'], 404);
        }

        $perPage = $request->get('per_page', 10);

        $orders = ShopifyOrder::where('company_id', $selectedCompany->id)
            ->where('customer_id', $customerId)
            ->orderBy('created_at', 'desc')
            ->paginate($perPage);

        return response()->json([
            'data' => [
                'customer' => $customer,
                'orders' => $orders->items(),
            ],
            'meta' => [
                'current_page' => $orders->currentPage(),
                'last_page' => $orders->lastPage(),
                'per_page' => $orders->perPage(),
                'total' => $orders->total(),
            ]
        ]);
    }

    public function store(StoreCustomerRequest $request, ShopifyCustomerApiService $customerApiService): JsonResponse
    {
        $store = ShopifyStore::query()->findOrFail($request->get('store_id'));

        $shopifyCustomer = $customerApiService->createCustomer($store, $request->validated());

        EntityFlag::recordSyncState(EntityFlag::CUSTOMER, (string) $shopifyCustomer['id']);

        return response()->json([
            'message' => 'Customer created on Shopify. We will sync it locally via webhook.',
            'shopify_id' => $shopifyCustomer['id'] ?? null,
        ], 201);
    }
}
