<?php

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $company_id
 * @property string $shop_url
 * @property string $access_token
 * @property string $scopes
 * @property boolean $is_active
 */
class ShopifyStore extends Model
{
    use Auditable;

    protected $fillable = [
        'company_id', 'shop_url', 'access_token', 'scopes', 'is_active', 'updated_by'
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean'
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function products(): HasMany
    {
        return $this->hasMany(ShopifyProduct::class, 'shop_url', 'shop_url');
    }

    public function customers(): HasMany
    {
        return $this->hasMany(Customer::class, 'shop_url', 'shop_url');
    }

    public function orders(): HasMany
    {
        return $this->hasMany(ShopifyOrder::class, 'shop_url', 'shop_url');
    }

    public function purge(): void
    {
        $this->products()
            ->where('shop_url', $this->shop_url)
            ->delete();

        $this->orders()
            ->where('shop_url', $this->shop_url)
            ->delete();

        $this->customers()
            ->where('shop_url', $this->shop_url)
            ->delete();
    }
}
