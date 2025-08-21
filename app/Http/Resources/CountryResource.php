<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CountryResource extends JsonResource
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
            'name' => $this->name,
            'iso_code2' => $this->iso_code2,
            'iso_code3' => $this->iso_code3,
            'zone' => $this->zone,
            'sort_id' => $this->sort_id,
            'status' => $this->status,
        ];
    }
}
