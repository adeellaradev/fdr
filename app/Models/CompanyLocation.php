<?php

declare(strict_types=1);

namespace App\Models;

use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use phpDocumentor\Reflection\Types\Boolean;


/**
 * @property int $id
 * @property Boolean $status
 * @property string $city
 * @property-read Company $company
 * @property-read static markAsActive()
 */
final class CompanyLocation extends Model
{
    use Auditable;

    protected $guarded = [];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function state(): BelongsTo
    {
        return $this->belongsTo(State::class);
    }

    public function country(): BelongsTo
    {
        return $this->belongsTo(Country::class);
    }

    public function markAsActive(): void
    {
        $this->company->locations()->update(['is_active' => false]);

        $this->update(['is_active' => true]);
    }
}
