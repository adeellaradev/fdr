<?php

declare(strict_types=1);

namespace App\Models;

use App\Traits\Auditable;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $company_id
 * @property string $shopify_customer_id
 * @property string|null $email
 * @property string|null $first_name
 * @property string|null $last_name
 * @property string|null $phone
 * @property array|null $addresses
 * @property bool $accepts_marketing
 * @property string|null $state
 * @property int $orders_count
 * @property float $total_spent
 * @property string $currency
 * @property string $shop_url
 * @property Carbon|null $shopify_created_at
 * @property Carbon|null $shopify_updated_at
 * @property array|null $tags
 * @property string|null $note
 * @property bool $verified_email
 * @property array|null $raw_data
 * @property-read Company $company
 */
final class Customer extends Model
{
    use Auditable;

    protected $fillable = [
        'company_id',
        'customer_id',
        'email',
        'first_name',
        'last_name',
        'phone',
        'addresses',
        'accepts_marketing',
        'state',
        'orders_count',
        'total_spent',
        'currency',
        'shop_url',
        'shopify_created_at',
        'shopify_updated_at',
        'tags',
        'note',
        'verified_email',
        'raw_data',
        'created_by',
        'updated_by'
    ];

    protected $casts = [
        'addresses' => 'array',
        'accepts_marketing' => 'boolean',
        'orders_count' => 'integer',
        'total_spent' => 'decimal:2',
        'shopify_created_at' => 'datetime',
        'shopify_updated_at' => 'datetime',
        'tags' => 'array',
        'verified_email' => 'boolean',
        'raw_data' => 'array',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function getFullNameAttribute(): string
    {
        return trim("{$this->first_name} {$this->last_name}");
    }

    public function getDefaultAddressAttribute(): ?array
    {
        if (!$this->addresses) {
            return null;
        }

        return collect($this->addresses)->firstWhere('default', true)
            ?? collect($this->addresses)->first();
    }

    /**
     * Create or update customer from Shopify data
     */
    public static function createOrUpdateFromShopify(array $shopifyData, int $companyId, string $shopUrl): self
    {
        $auditData = extractAuditData($shopifyData);

        $customerData = array_merge([
            'company_id' => $companyId,
            'customer_id' => $shopifyData['id'],
            'email' => $shopifyData['email'] ?? null,
            'first_name' => $shopifyData['first_name'] ?? null,
            'last_name' => $shopifyData['last_name'] ?? null,
            'phone' => $shopifyData['phone'] ?? null,
            'addresses' => $shopifyData['addresses'] ?? null,
            'accepts_marketing' => $shopifyData['accepts_marketing'] ?? false,
            'state' => $shopifyData['state'] ?? null,
            'orders_count' => $shopifyData['orders_count'] ?? 0,
            'total_spent' => $shopifyData['total_spent'] ?? 0,
            'currency' => $shopifyData['currency'] ?? 'USD',
            'shop_url' => $shopUrl,
            'shopify_created_at' => $shopifyData['created_at'] ?? null,
            'shopify_updated_at' => $shopifyData['updated_at'] ?? null,
            'tags' => !empty($shopifyData['tags']) ? explode(',', $shopifyData['tags']) : null,
            'note' => $shopifyData['note'] ?? null,
            'verified_email' => $shopifyData['verified_email'] ?? false,
            'raw_data' => $shopifyData
        ], $auditData);

        return static::updateOrCreate(
            [
                'company_id' => $companyId,
                'customer_id' => $shopifyData['id'],
                'shop_url' => $shopUrl,
            ],
            $customerData
        );
    }

    #[Scope]
    public function forCompany($query, int $companyId)
    {
        return $query->where('company_id', $companyId);
    }

    #[Scope]
    public function byShopUrl($query, string $shopUrl)
    {
        return $query->where('shop_url', $shopUrl);
    }

    #[Scope]
    public function byFilters($query)
    {
        $search = request('search');
        $status = request('status');
        $sortBy = request('sort_by', 'product_id');
        $sortDirection = request('sort_direction', 'desc');

        return $query
            ->when($search, function ($q) use ($search) {
                $q->where(function ($query) use ($search) {
                    $query->where('email', 'LIKE', "%{$search}%")
                        ->orWhere('first_name', 'LIKE', "%{$search}%")
                        ->orWhere('last_name', 'LIKE', "%{$search}%");
                });
            })
            ->when($status && $status !== 'all', function ($q) use ($status) {
                $q->where('status', $status);
            })
            ->when($this->isValidSort(), function ($q) use ($sortBy, $sortDirection) {
                if ($sortBy === 'name') {
                    $q->orderBy('first_name', $sortDirection)
                        ->orderBy('last_name', $sortDirection); // <- second sort
                } else {
                    $q->orderBy($sortBy, $sortDirection);
                }
            }, function ($q) {
                $q->orderBy('customer_id', 'desc');
            });

    }

    private function isValidSort(): bool
    {
        $sortBy = request('sort_by');
        $sortDirection = request('sort_direction');

        return !blank($sortBy) && !blank($sortDirection);
    }
}
