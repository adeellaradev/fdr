<?php

declare(strict_types=1);

namespace App\Http\Requests\Api;

use Illuminate\Foundation\Http\FormRequest;

final class ProductRequest extends FormRequest
{
    /**
     * @return string[]
     */
    public function rules(): array
    {
        return [
            'code' => 'string|max:255',
            'description' => 'string|max:255',
            'status' => 'sometimes|string|in:active,inactive,hold',
            'low_inv_alert' => 'sometimes|integer|min:0',
            'brand_id' => 'sometimes|nullable|integer|exists:companies,id',
            'description_customs' => 'sometimes|nullable|string|max:255',
            'hs_code' => 'sometimes|nullable|string|max:255',
            'whs_ins_value' => 'sometimes|numeric|min:0',
            'ship_ins_value' => 'sometimes|numeric|min:0',
            'country_id' => 'sometimes|nullable|integer|exists:countries,id',
            'velocity' => 'sometimes|nullable|string|max:255',
            'oversize_sku' => 'sometimes|boolean',
            'heavy_sku' => 'sometimes|boolean',
            'ref1' => 'sometimes|nullable|string|max:255',
            'ref2' => 'sometimes|nullable|string|max:255',
            'ref3' => 'sometimes|nullable|string|max:255',
            'ref4' => 'sometimes|nullable|string|max:255',
            'ref5' => 'sometimes|nullable|string|max:255',
            'comments' => 'sometimes|nullable|string',
            'reason_on_hold' => 'sometimes|nullable|string',
            'error_fields' => 'sometimes|nullable|string',
        ];
    }
}
