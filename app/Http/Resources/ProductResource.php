<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @OA\Schema(
 *     schema="Product",
 *     type="object",
 *     title="Product",
 *     description="Product model",
 *     @OA\Property(property="id", type="integer", example=1),
 *     @OA\Property(property="code", type="string", example="SKU001"),
 *     @OA\Property(property="brand_id", type="integer", nullable=true, example=1),
 *     @OA\Property(property="description", type="string", example="Product description"),
 *     @OA\Property(property="description_customs", type="string", nullable=true, example="Customs description"),
 *     @OA\Property(property="hs_code", type="string", nullable=true, example="123456"),
 *     @OA\Property(property="whs_ins_value", type="number", format="decimal", example=100.50),
 *     @OA\Property(property="ship_ins_value", type="number", format="decimal", example=200.75),
 *     @OA\Property(property="low_inv_alert", type="integer", nullable=true, example=10),
 *     @OA\Property(property="country_id", type="integer", nullable=true, example=1),
 *     @OA\Property(property="velocity", type="string", nullable=true, example="fast"),
 *     @OA\Property(property="oversize_sku", type="boolean", example=false),
 *     @OA\Property(property="heavy_sku", type="boolean", example=false),
 *     @OA\Property(property="ref1", type="string", nullable=true, example="ref1"),
 *     @OA\Property(property="ref2", type="string", nullable=true, example="ref2"),
 *     @OA\Property(property="ref3", type="string", nullable=true, example="ref3"),
 *     @OA\Property(property="ref4", type="string", nullable=true, example="ref4"),
 *     @OA\Property(property="ref5", type="string", nullable=true, example="ref5"),
 *     @OA\Property(property="comments", type="string", nullable=true, example="Product comments"),
 *     @OA\Property(property="status", type="string", enum={"active", "inactive", "hold"}, example="active"),
 *     @OA\Property(property="reason_on_hold", type="string", nullable=true, example="Quality issue"),
 *     @OA\Property(property="error_fields", type="string", nullable=true)
 * )
 */
final class ProductResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'brand_id' => $this->brand_id,
            'description' => $this->description,
            'description_customs' => $this->description_customs,
            'hs_code' => $this->hs_code,
            'whs_ins_value' => $this->whs_ins_value,
            'ship_ins_value' => $this->ship_ins_value,
            'low_inv_alert' => $this->low_inv_alert,
            'country_id' => $this->country_id,
            'velocity' => $this->velocity,
            'oversize_sku' => $this->oversize_sku,
            'heavy_sku' => $this->heavy_sku,
            'ref1' => $this->ref1,
            'ref2' => $this->ref2,
            'ref3' => $this->ref3,
            'ref4' => $this->ref4,
            'ref5' => $this->ref5,
            'comments' => $this->comments,
            'status' => $this->status,
            'reason_on_hold' => $this->reason_on_hold,
            'error_fields' => $this->error_fields
        ];
    }
}
