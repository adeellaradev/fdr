<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ShopifyProduct extends Model
{
    use Auditable;

    protected $fillable = [
        'company_id', 'shop_url', 'product_id', 'title', 'description', 'vendor', 'product_type', 'handle', 'status',
        'price', 'image_url', 'inventory_quantity', 'tags', 'variants_count', 'created_at_shopify', 'updated_at_shopify', 'raw_data', 'created_by', 'updated_by'
    ];

    protected $casts = [
        'raw_data' => 'array',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(ShopifyStore::class, 'shop_url', 'shop_url');
    }

    #[Scope]
    public function byFilters($query)
    {
        $status = request('status');

        return $query
            ->when(
                request('search'),
                fn($q, $search) => $q->where('title', 'LIKE', "%{$search}%")
            )
            ->when(
                ($status && $status !== 'all'),
                fn($q) => $q->where('status', $status)
            )
            ->when(
                $this->isValidSort(),
                fn($q) => $q->orderBy(
                    request('sort_by', 'product_id'),
                    request('sort_direction', 'desc')
                ),
                fn($q) => $q->orderBy('product_id', 'desc')
            );
    }

    private function isValidSort(): bool
    {
        $sortBy = request('sort_by');
        $sortDirection = request('sort_direction');

        return !blank($sortBy) && !blank($sortDirection);
    }
}
