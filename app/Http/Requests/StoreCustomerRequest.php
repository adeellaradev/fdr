<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

final class StoreCustomerRequest extends FormRequest
{
    /**
     * @return array[]
     */
    public function rules(): array
    {
        return [
            'store_id' => ['required','integer','exists:shopify_stores,id'],

            'email' => ['nullable','email'],
            'phone' => ['nullable','string'],
            'first_name' => ['nullable','string','max:150'],
            'last_name'  => ['nullable','string','max:150'],
            'verified_email' => ['boolean'],
            'accepts_marketing' => ['boolean'],

            // addresses
            'addresses' => ['nullable','array'],
            'addresses.*.company'      => ['nullable','string','max:150'],
            'addresses.*.address1'     => ['nullable','string','max:255'],
            'addresses.*.address2'     => ['nullable','string','max:255'],
            'addresses.*.city'         => ['nullable','string','max:150'],
            'addresses.*.province'     => ['nullable','string','max:150'],
            'addresses.*.country'      => ['nullable','string','max:150'],
            'addresses.*.country_code' => ['nullable','string','max:150'],
            'addresses.*.code'         => ['nullable','string','max:150'],
            'addresses.*.zip'          => ['nullable','string','max:50'],
            'addresses.*.phone'        => ['nullable','string','max:50'],
            'addresses.*.default'      => ['boolean'],
        ];
    }
}
