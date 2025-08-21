<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\ShopifyStore;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

final readonly class ShopifyStoreContextService
{
    protected array $storeUrls;

    protected ?Collection $stores;

    public function __construct()
    {
        $this->storeUrls = get_user_store_urls();
        $this->stores = get_user_stores();
    }

    public function storeUrls(): array
    {
        return $this->storeUrls;
    }

    public function stores(): ?Collection
    {
        return $this->stores;
    }

    public function hasStores(): bool
    {
        return !empty($this->storeUrls);
    }

    public function getActiveCompany()
    {
        /** @var User $user */
        $user = Auth::user();

        return $user->selectedCompany();
    }

    public function getActiveCompanyID()
    {
        return $this->getActiveCompany()?->id;
    }

    public function findStoreByOrder(int|string $orderId): ?ShopifyStore
    {
        if ( ! $this->hasStores() ) {
            return null;
        }

        return ShopifyStore::query()
            ->whereIn('shop_url', $this->storeUrls)
            ->whereHas('orders', function ($q) use ($orderId) {
                $q->where(function ($query) use ($orderId) {
                    $query->where('order_id', $orderId)
                        ->orWhere('id', $orderId);
                });
            })
            ->first();
    }

    public function findStoreByProduct(int|string $productId): ?ShopifyStore
    {
        if ( ! $this->hasStores() ) {
            return null;
        }

        return ShopifyStore::query()
            ->whereIn('shop_url', $this->storeUrls)
            ->whereHas('products', function ($q) use ($productId) {
                $q->where(function ($query) use ($productId) {
                    $query->where('product_id', $productId)
                        ->orWhere('id', $productId);
                });
            })
            ->first();
    }
}
