<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $type
 * @property string $type_id
 * @property int $user_id
 * @property boolean $is_created
 */
final class EntityFlag extends Model
{
    const PRODUCT = 'products';
    const ORDER = 'orders';
    const CUSTOMER = 'customers';

    protected $fillable = [
        'type',
        'type_id',
        'user_id',
        'is_created'
    ];

    protected function casts(): array
    {
        return [
            'is_created' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        self::creating(function (EntityFlag $model) {
            $model->user_id = auth()->id();
        });
    }

    public static function recordSyncState(string $type, string $typeId, bool $isCreated = true): self
    {
        return self::create([
            'type' => $type,
            'type_id' => $typeId,
            'is_created' => $isCreated,
        ]);
    }

    public static function findByProductId($id)
    {
        return self::where('type', self::PRODUCT)->where('type_id', $id)->first();
    }

    public static function findByOrderId($id)
    {
        return self::where('type', self::ORDER)->where('type_id', $id)->first();
    }

    public static function findByCustomerId($id)
    {
        return self::where('type', self::CUSTOMER)->where('type_id', $id)->first();
    }

    public function getActionColumnName(): string
    {
        return $this->is_created ? 'created_by' : 'updated_by';
    }
}
