<?php

use App\Models\ShopifyStore;
use Illuminate\Support\Collection;

/**
 * get the current user selected store.
 */
if (!function_exists('selected_store')) {
    function selected_store(): ?ShopifyStore
    {
        $userId = auth()->id();
        $store = ShopifyStore::where('user_id', $userId);

        if ($selectedId = session('selected_store_id')) {
            return $store->where('id', $selectedId)->first() ?? $store->first();
        }

        return $store->first();
    }
}

/**
 * Retrieve all Shopify stores associated with the currently authenticated user.
 *
 * @return Collection|null
 */
if (!function_exists('get_user_stores')) {
    function get_user_stores(): ?Collection
    {
        $user = auth()->user();

        if ($company = $user->selectedCompany()) {
            return ShopifyStore::where('company_id', $company->id)->get();
        }

        return collect();
    }
}

/**
 * Retrieve all Shopify store urls associated with the currently authenticated user.
 *
 * @return array|null
 */
if (!function_exists('get_user_store_urls')) {
    /**
     * Get all Shopify store URLs associated with the authenticated user.
     *
     * @return array|null
     */
    function get_user_store_urls(): ?array
    {
        $user = auth()->user();

        if ($company = $user->selectedCompany()) {

            return ShopifyStore::where('company_id', $company->id)
                ->whereNotNull('shop_url')
                ->pluck('shop_url')
                ->unique()
                ->values()
                ->toArray();
        }

        return [];
    }
}

if (!function_exists('extractAuditData')) {
    /**
     * Extract audit-related data from a keyed entity inside a payload array.
     *
     * @param array  $data The array containing 'entity' or similar key.
     * @param string $key  The key name to extract from (default: 'entity').
     * @return array
     */
    function extractAuditData(array &$data, string $key = 'entity'): array
    {
        $actionData = [];

        if (!empty($data[$key]) && isset($data[$key]['user_id'])) {
            $userId = $data[$key]['user_id'];
            $actionData['updated_by'] = $userId;

            if (!empty($data[$key]['is_created'])) {
                $actionData['created_by'] = $userId;
            }

            unset($data[$key]);
        }

        return $actionData;
    }
}

