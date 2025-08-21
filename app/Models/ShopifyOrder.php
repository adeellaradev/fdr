<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ShopifyOrder extends Model
{
    use Auditable;

    protected $fillable = [
        'company_id', 'order_id', 'shop_url', 'order_number', 'name', 'email', 'financial_status', 'fulfillment_status',
        'processing_status', 'currency', 'total_price', 'subtotal_price', 'total_tax', 'total_discounts', 'total_line_items_price',
        'line_items_count', 'total_quantity', 'total_weight', 'shipping_method', 'shipping_address', 'billing_address',
        'tags', 'note', 'created_at_shopify', 'updated_at_shopify', 'raw_data', 'created_by', 'updated_by'
    ];

    protected $casts = [
        'raw_data' => 'array',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function boxes(): HasMany
    {
        return $this->hasMany(BoxSize::class);
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(ShopifyStore::class, 'shop_url', 'shop_url');
    }

    #[Scope]
    public function byFilters($query)
    {
        $status = request('status');
        $sortBy = request('sort_by', 'created_at_shopify');
        $sortDirection = request('sort_direction', 'desc');
        $search = request('search');

        return $query
            ->when(
                $search,
                fn($q) => $q->where(function ($query) use ($search) {
                    $query->where('email', 'LIKE', "%{$search}%")
                        ->orWhere('name', 'LIKE', "%{$search}%")
                        ->orWhere('order_number', 'LIKE', "%{$search}%");
                })
            )
            ->when($status && $status !== 'all', function ($q) use ($status) {
                $q->where(function ($query) use ($status) {
                    match ($status) {
                        'unfulfilled' => $query->where(function ($q) {
                            $q->whereNull('fulfillment_status')
                                ->orWhere('fulfillment_status', 'unfulfilled');
                        }),
                        'unpaid' => $query->where('financial_status', '!=', 'paid'),
                        'open' => $query->where(function ($q) {
                            $q->whereRaw('json_extract(raw_data, "$.cancelled_at") IS NULL')
                                ->where(function ($subQuery) {
                                    $subQuery->where('financial_status', '!=', 'paid')
                                        ->orWhereNull('fulfillment_status')
                                        ->orWhere('fulfillment_status', 'unfulfilled');
                                });
                        }),
                        'archived' => $query->where(function ($q) {
                            $q->whereRaw('json_extract(raw_data, "$.cancelled_at") IS NOT NULL')
                                ->orWhere('financial_status', 'refunded');
                        }),
                        default => null,
                    };
                });
            })
            ->when(
                $this->isValidSort(),
                fn($q) => $q->orderBy($sortBy, $sortDirection),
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
