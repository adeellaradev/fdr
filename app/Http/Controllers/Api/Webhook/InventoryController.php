<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\Webhook;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

final class InventoryController extends Controller
{
    public function handleOrderInventory(Request $request)
    {
        $inventory = $request->all();

        Log::info("Received Shopify inventory webhook", [
            'response' => json_encode($request->all()),
            'inventory_id' => $inventory['id'] ?? 'not_provided',
            'shop_domain' => $request->header('X-Shopify-Shop-Domain'),
        ]);
    }
}
