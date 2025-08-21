<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\BoxSizeStatus;
use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Model;

final class BoxSize extends Model
{
    use Auditable;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'order_id',
        'name',
        'description',
        'box_l',
        'box_w',
        'box_h',
        'box_cube',
        'packaging_weight',
        'cost',
        'carrier',
        'shipping_service',
        'status',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'box_l' => 'decimal:2',
        'box_w' => 'decimal:2',
        'box_h' => 'decimal:2',
        'box_cube' => 'decimal:4',
        'packaging_weight' => 'decimal:3',
        'status' => BoxSizeStatus::class
    ];

    /**
     * Calculate box volume automatically.
     *
     * @return float
     */
    public function calculateBoxCube(): float
    {
        return $this->box_l * $this->box_w * $this->box_h;
    }

    /**
     * Get formatted dimensions string.
     *
     * @return string
     */
    public function getDimensionsAttribute(): string
    {
        return "{$this->box_l} x {$this->box_w} x {$this->box_h} cm";
    }

    /**
     * Boot method to handle model events.
     */
    protected static function boot()
    {
        parent::boot();

        // Auto-calculate box_cube before saving
        static::saving(function ($packaging) {
            if ($packaging->box_l && $packaging->box_w && $packaging->box_h) {
                $packaging->box_cube = $packaging->calculateBoxCube();
            }
        });
    }
}
