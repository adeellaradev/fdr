<?php

declare(strict_types=1);

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;

final class Company extends Model implements HasMedia
{
    use InteractsWithMedia, Auditable;

    protected $guarded = [];

    protected $appends = [
        'image_url',
        'slip_logo_url'
    ];

    public function getCasts(): array
    {
        return [
            'is_selected' => 'boolean',
            'is_equal_ship' => 'boolean',
            'is_onboarding' => 'boolean',
            'is_vip' => 'boolean',
        ];
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class);
    }

    public function stores(): HasMany
    {
        return $this->hasMany(ShopifyStore::class);
    }

    public function locations(): HasMany
    {
        return $this->hasMany(CompanyLocation::class);
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(Company::class, 'parent_id', 'id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(Company::class, 'parent_id', 'id');
    }

    public function descendants()
    {
        return $this->children()->with('descendants');
    }

    public function getImageUrlAttribute(): ?string
    {
        return $this->getFirstMediaUrl('logos') ?: null;
    }

    public function getSlipLogoUrlAttribute(): ?string
    {
        return $this->getFirstMediaUrl('slip_logos') ?: null;
    }

    public function markAsSelected(): void
    {
        $this->update(['is_selected' => true]);
    }
}
