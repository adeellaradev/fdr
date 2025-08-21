<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Permission;

class SyncRoutePermissions extends Command
{
    protected $signature = 'permissions:sync-from-routes';
    protected $description = 'Create permissions based on named routes';

    public function handle()
    {
        $ignoreList = [
            "sanctum.csrf-cookie",
            "shopify.webhook.products.create",
            "shopify.webhook.products.update",
            "shopify.webhook.products.delete",
            "shopify.webhook.orders.create",
            "shopify.webhook.orders.update",
            "shopify.webhook.orders.delete",
            "shopify.webhook.inventory_levels.update",
            "shopify.webhook.customers.create",
            "shopify.webhook.customers.update",
            "shopify.webhook.customers.delete",
            "shopify.webhook.app.uninstalled",
            "home",
            "profile.edit",
            "profile.update",
            "profile.destroy",
            "settings.edit",
            "settings.update",
            "appearance",
            "shopify.install",
            "shopify.callback",
            "app.destroy",
            "password.edit",
            "password.update",
            "register",
            "login",
            "password.request",
            "password.email",
            "password.reset",
            "password.store",
            "verification.notice",
            "verification.verify",
            "verification.send",
            "password.confirm",
            "logout",
            "storage.local",
            "invite-user.verify",
            "products.store",//API Permissions
            "products.update",
            "products.index",
            "products.inventories.index",
            "products.inventories.update",
            "products.price.update",
            "products.orders.index",
            "products.variants.index",
            "products.variants.store",
            "products.variants.update",
            "products.variants.destroy",
            "products.options.index",
            "products.options.cleanup",
            "products.images.store",
            "products.images.index",
            "products.images.destroy",
            "products.images.update",
            "products.images.destroy",
            "orders.index",
            "orders.show",
            "orders.update",
            "orders.fulfill",
            "orders.mark-paid",
            "orders.cancel",
            "orders.create",
            "customers.index",
            "customers.store",
            "customers.update",
            "companies.index",
            "companies.store",
            "companies.select",
            "companies.users.index",
            "locations.index",
            "locations.select",
            "fco-3pl.index",
            "fco-3pl.subscribe",
            "company.stores",
            "countries.index",
            "states.index",
            "cities.index",
            "roles.index",
            "l5-swagger.default.api",
            "l5-swagger.default.oauth2_callback",
            "l5-swagger.default.docs",
            "l5-swagger.default.asset",
        ];

        $routes = collect(Route::getRoutes())
            ->map(fn ($route) => [
                'name'   => $route->getName(),
                'uri'    => $route->uri()
            ])
            ->filter(fn ($route) => $route['name'])
            ->reject(function ($route) use ($ignoreList) {
                return in_array($route['name'], $ignoreList, true)
                    || Str::contains($route['uri'], 'api/v1');
            })
            ->unique()
            ->values();

        $created = 0;

        foreach ($routes as $route) {
            $permission = Permission::firstOrCreate(['name' => $route['name']]);
            if ($permission->wasRecentlyCreated) {
                $this->info("Created: {$route['name']}");
                $created++;
            }
        }

        $this->info("✅ {$created} permission(s) created.");
    }
}
