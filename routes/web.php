<?php

use App\Http\Controllers\Admin\CustomerController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\VariantController;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\BoxSizeController;
use App\Http\Controllers\CompanyController;
use App\Http\Controllers\CompanyEmailVerifyController;
use App\Http\Controllers\Fco3plController;
use App\Http\Controllers\LocationController;
use App\Http\Controllers\RolePermissionController;
use App\Http\Controllers\ShopifyController;
use App\Http\Controllers\Api\StoreController;
use App\Http\Controllers\ShopifyCustomerController;
use App\Http\Controllers\ShopifyOrderController;
use App\Http\Controllers\ShopifyProductController;
use App\Http\Controllers\WorldController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('auth/login');
})->name('home')->middleware('guest');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

Route::get('/verify-email/{token}', [CompanyEmailVerifyController::class, 'verify'])->name('invite-user.verify');

Route::middleware(['auth'])
//    ->prefix('admin')
    ->group(function () {
        Route::get('/products', function () {
            return Inertia::render('admin/products');
        })->name('products');

        Route::post('/products', [ProductController::class, 'store'])->name('products.store');
        Route::put('/products/{id}', [ProductController::class, 'update'])->name('products.update');
        Route::get('/products/download/sample', [ProductController::class, 'downloadSample'])->name('products.sample');
        Route::post('/products/import', [ProductController::class, 'import'])->name('products.import');

        Route::get('/api/products', [ProductController::class, 'index'])->name('products.index');
        Route::get('/api/products/{id}', [ProductController::class, 'show'])->name('products.show');
        Route::get('/api/products/{id}/inventory', [ProductController::class, 'getInventory'])->name('products.inventories.index');
        Route::post('/api/products/{id}/inventory', [ProductController::class, 'updateInventory'])->name('products.inventories.update');
        Route::post('/api/products/{id}/price', [ProductController::class, 'updatePrice'])->name('products.price.update');
        Route::get('/api/products/{id}/orders', [OrderController::class, 'getOrdersByProduct'])->name('products.orders.index');

        // Variant management routes
        Route::get('/api/products/{productId}/variants', [VariantController::class, 'index'])->name('products.variants.index');
        Route::post('/api/products/{productId}/variants', [VariantController::class, 'store'])->name('products.variants.store');
        Route::put('/api/products/{productId}/variants/{variantId}', [VariantController::class, 'update'])->name('products.variants.update');
        Route::delete('/api/products/{productId}/variants/{variantId}', [VariantController::class, 'destroy'])->name('products.variants.destroy');
        Route::put('/api/products/{productId}/options', [VariantController::class, 'updateOptions'])->name('products.options.index');
        Route::post('/api/products/{productId}/options/cleanup', [VariantController::class, 'cleanupOptions'])->name('products.options.cleanup');

        // Image management routes
        Route::post('/api/products/{productId}/images', [ProductController::class, 'uploadImages'])->name('products.images.store');
        Route::get('/api/products/{productId}/images', [ProductController::class, 'getImages'])->name('products.images.index');
        Route::delete('/api/products/{productId}/images/{imageId}', [ProductController::class, 'deleteImage'])->name('products.images.destroy');
        Route::put('/api/products/{productId}/images/{imageId}', [ProductController::class, 'updateImage'])->name('products.images.update');
        Route::post('/api/products/{productId}/variants/{variantId}/images', [VariantController::class, 'uploadImages'])->name('products.images.destroy');

        Route::get('/api/orders', [OrderController::class, 'index'])->name('orders.index');
        Route::get('/api/orders/{orderId}', [OrderController::class, 'show'])->name('orders.show');
        Route::post('/api/orders/{orderId}', [OrderController::class, 'update'])->name('orders.update');
        Route::post('/api/orders/{orderId}/fulfill', [OrderController::class, 'fulfillOrder'])->name('orders.fulfill');
        Route::post('/api/orders/{orderId}/mark-paid', [OrderController::class, 'markAsPaid'])->name('orders.mark-paid');
        Route::post('/api/orders/{orderId}/cancel', [OrderController::class, 'cancelOrder'])->name('orders.cancel');
        Route::post('/api/orders', [OrderController::class, 'create'])->name('orders.create');

        Route::prefix('api')->group(function () {
            Route::apiResource('/customers', CustomerController::class)->only(['index', 'store', 'update']);
        });

        Route::get('/api/companies', [CompanyController::class, 'index'])->name('companies.index');
        Route::post('/api/companies/create', [CompanyController::class, 'store'])->name('companies.store');
        Route::post('/api/companies/{company}/select', [CompanyController::class, 'select'])->name('companies.select');
        Route::get('/api/companies/users', [CompanyController::class, 'users'])->name('companies.users.index');
        Route::post('/api/companies/users/{user}/role', [CompanyController::class, 'updateRole'])->name('users.update.role');

        Route::get('/api/locations', [LocationController::class, 'index'])->name('locations.index');
        Route::post('/api/locations/{company_location}/select', [LocationController::class, 'select'])->name('locations.select');

        Route::get('/api/fco-3pl', [Fco3plController::class, 'index'])->name('fco-3pl.index');
        Route::post('/api/fco-3pl/{company}/subscribe', [Fco3plController::class, 'subscribe'])->name('fco-3pl.subscribe');

        Route::get('/api/company/stores', [StoreController::class, 'index'])->name('company.stores');

        Route::get('/api/countries', [WorldController::class, 'countries'])->name('countries.index');
        Route::get('/api/countries/{country_id}/states', [WorldController::class, 'states'])->name('states.index');
        Route::get('/api/countries/{country_id}/states/{state_id}/cities', [WorldController::class, 'cities'])->name('cities.index');

        Route::get('/api/roles', [RolePermissionController::class, 'roles'])->name('roles.index');
        Route::put('/api/roles/{role}', [RolePermissionController::class, 'update'])->name('roles.update');
        Route::get('/api/permissions', [RolePermissionController::class, 'index'])->name('permissions.index');
        Route::post('/api/roles/{role}/permissions', [RolePermissionController::class, 'updatePermissions'])->name('permissions.update');

        Route::middleware(['check.permission'])->group(function () {

            Route::prefix('api')->group(function () {
                Route::post('/box-sizes/{order}', [BoxSizeController::class, 'store'])->name('box-sizes.store');
                Route::post('/box-sizes/{box_size}/status', [BoxSizeController::class, 'updateStatus'])->name('box-sizes.update.status');
                Route::delete('/box-sizes/{box_size}', [BoxSizeController::class, 'destroy'])->name('box-sizes.destroy');
            });

            Route::get('/products/create', [ProductController::class, 'create'])->name('products.create');

            Route::get('/products/{id}/edit', [ProductController::class, 'edit'])->name('products.edit');

            Route::post('/api/shopify/orders/sync', [ShopifyOrderController::class, 'sync'])->name('orders.sync');

            Route::get('/stores', function () {
                return Inertia::render('admin/stores');
            })->name('stores');

            Route::get('/products/{id}', function ($id) {
                return Inertia::render('admin/product-details', ['productId' => $id]);
            })->name('products.show');

            Route::post('api/companies/{companyId}/users/invite', [CompanyController::class, 'inviteUser'])->name('companies.users.invite');

            Route::get('/shopify/products', [ShopifyProductController::class, 'index'])->name('products.sync');

            Route::post('/api/locations/{company}', [LocationController::class, 'store'])->name('locations.store');
            Route::put('/api/locations/{location}', [LocationController::class, 'update'])->name('locations.update');

            Route::get('/shopify/customers', [ShopifyCustomerController::class, 'sync'])->name('customers.sync');

            Route::get('/orders', function () {
                return Inertia::render('admin/orders');
            })->name('orders');

            Route::get('/finance', function () {
                return Inertia::render('admin/finance');
            })->name('finance');

            Route::get('/customers', function () {
                return Inertia::render('admin/customers');
            })->name('customers');

            Route::get('/customers/create', function () {
                return Inertia::render('admin/create-customer');
            })->name('customers.create');

            Route::get('/inventory', function () {
                return Inertia::render('admin/inventory');
            })->name('inventory');

            Route::get('/inventory/{id}', function ($id) {
                return Inertia::render('admin/inventory-details', ['productId' => $id]);
            })->name('inventory.show');

//            Route::get('/company/users/invite', function () {
//                return Inertia::render('admin/invite-user');
//            })->name('users.invite');

//    Route::post('/store/switch', function (\Illuminate\Http\Request $request) {
//        $request->validate(['store_id' => 'required|exists:shopify_stores,id']);
//
//        session(['selected_store_id' => $request->store_id]);
//
//        return back(); // Or return Inertia::location(url()->previous());
//    })->name('store.switch');
        });
    });

Route::get('/shopify/install', [ShopifyController::class, 'install'])->name('shopify.install');
Route::get('/shopify/callback', [ShopifyController::class, 'callback'])->name('shopify.callback');
//Route::get('/shopify/products', [ShopifyController::class, 'fetchProducts'])->name('products.index');
Route::delete('/shopify/{store}/delete', [ShopifyController::class, 'destroy'])->name('app.destroy');


// Sarah
use App\Http\Controllers\NetworkController;
Route::get('/network/map', [NetworkController::class, 'map'])->name('network.map');

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
