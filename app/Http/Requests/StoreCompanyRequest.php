<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCompanyRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'client_id' => ['required', 'string', 'max:255'],
            'name' => ['required', 'string', 'max:255'],
            'status' => ['required', 'string', 'max:255'],
            'legal_client_name' => ['nullable', 'string', 'max:255'],
//            'parent_company' => ['nullable', 'string', 'max:255'],
            'parent_id' => ['nullable', 'numeric', 'exists:companies,id'],
            'brand' => ['nullable', 'string', 'max:255'],
            'address_1' => ['nullable', 'string', 'max:255'],
            'address_2' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:255'],
            'state' => ['nullable', 'string', 'max:255'],
            'zip_code' => ['nullable', 'string', 'max:20'],
            'country' => ['nullable', 'string', 'max:255'],
            'phone_number' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255'],
            'fax' => ['nullable', 'string', 'max:20'],
            'site' => ['nullable', 'url'],
            'is_equal_ship' => ['nullable', 'boolean'],
            'is_onboarding' => ['nullable', 'boolean'],
            'is_vip' => ['nullable', 'boolean'],
            'image' => ['required', 'file', 'image', 'max:2048'],
            'packing_slip_logo' => ['nullable', 'file', 'image', 'max:2048'],
        ];
    }
}

