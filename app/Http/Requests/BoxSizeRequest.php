<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

final class BoxSizeRequest extends FormRequest
{
    /**
     * @return array
     */
    public function rules(): array
    {
        return [
            'boxes' => ['array', 'required'],
            'boxes.*.id' => ['nullable', 'integer', 'exists:box_sizes,id'],
            'boxes.*.name' => ['required', 'string'],
            'boxes.*.description' => ['required', 'string'],
            'boxes.*.box_l' => ['required', 'numeric', 'min:0'],
            'boxes.*.box_w' => ['required', 'numeric', 'min:0'],
            'boxes.*.box_h' => ['required', 'numeric', 'min:0'],
            'boxes.*.packaging_weight' => ['required', 'numeric', 'min:0'],
            'boxes.*.cost' => ['required', 'numeric', 'min:0'],
            'boxes.*.carrier' => ['required', 'string'],
            'boxes.*.shipping_service' => ['required'],
            'boxes.*.status' => ['nullable'],
        ];
    }
}
