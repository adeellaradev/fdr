<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ShopifyProduct;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

final class StoreController extends Controller
{
    public function index(): JsonResponse
    {
        /** @var User $user */
        $user = \request()->user();
        $selectedCompany = $user->selectedCompany();

        return response()->json($selectedCompany->stores ?? []);
    }

    public function selectStore(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'store_id' => 'required|integer|exists:shopify_stores,id'
        ]);

        /** @var User $user */
        $user = \request()->user();

        // Verify store belongs to user
        $store = $user->stores()->where('id', $validated['store_id'])->first();

        if (!$store) {
            return response()->json(['error' => 'Store not found or does not belong to user'], 404);
        }

        session(['selected_store_id' => $validated['store_id']]);

        return response()->json([
            'message' => 'Store selected successfully',
            'selected_store' => $store
        ]);
    }

    public function getCurrentStore(): JsonResponse
    {
        $selectedStore = selected_store();

        if (!$selectedStore) {
            return response()->json(['error' => 'No store selected'], 404);
        }

        return response()->json($selectedStore);
    }
}
