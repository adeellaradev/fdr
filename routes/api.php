<?php

use App\Http\Controllers\Api\Webhook\AppController;
use App\Http\Controllers\Api\Webhook\CustomerController;
use App\Http\Controllers\Api\Webhook\InventoryController;
use App\Http\Controllers\Api\Webhook\OrderController;
use App\Http\Controllers\Api\Webhook\ProductController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');


/***
 * Product Webhook Controller
 */
Route::post('/webhooks/shopify/products/create', [ProductController::class, 'handleProduct'])
     ->name('shopify.webhook.products.create');

Route::post('/webhooks/shopify/products/update', [ProductController::class, 'handleProduct'])
     ->name('shopify.webhook.products.update');

Route::post('/webhooks/shopify/products/delete', [ProductController::class, 'handleProductDelete'])
     ->name('shopify.webhook.products.delete');


/***
 * Order Webhook Controller
 */
Route::post('/webhooks/shopify/orders/create', [OrderController::class, 'handleOrderCreate'])
     ->name('shopify.webhook.orders.create');

Route::post('/webhooks/shopify/orders/updated', [OrderController::class, 'handleOrderUpdate'])
     ->name('shopify.webhook.orders.update');

Route::post('/webhooks/shopify/orders/delete', [OrderController::class, 'handleOrderDelete'])
     ->name('shopify.webhook.orders.delete');

/***
 * Inventory Webhook Controller
 */
Route::post('/webhooks/shopify/inventory_levels/update', [InventoryController::class, 'handleOrderInventory'])
    ->name('shopify.webhook.inventory_levels.update');

/***
 * Customer Webhook Controller
 */
Route::post('/webhooks/shopify/customers/create', [CustomerController::class, 'handleCustomerCreate'])
    ->name('shopify.webhook.customers.create');

Route::post('/webhooks/shopify/customers/update', [CustomerController::class, 'handleCustomerUpdate'])
    ->name('shopify.webhook.customers.update');

Route::post('/webhooks/shopify/customers/delete', [CustomerController::class, 'handleCustomerDelete'])
    ->name('shopify.webhook.customers.delete');

Route::post('/webhooks/shopify/app/uninstalled', [AppController::class, 'handleAppUninstalled'])
    ->name('shopify.webhook.app.uninstalled');


/**
 * FDR V1 API's
 */
Route::prefix('v1')
    ->group(function () {
        Route::post('/login', [\App\Http\Controllers\Api\V1\AuthController::class, 'login']);
        Route::post('/register', [\App\Http\Controllers\Api\V1\AuthController::class, 'register']);

        Route::middleware('auth:sanctum')
            ->group(function () {
                Route::post('/logout', [\App\Http\Controllers\Api\V1\AuthController::class, 'logout']);

                Route::apiResource('/products', \App\Http\Controllers\Api\V1\ProductController::class);
            });
    });
