<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\CompanyLocation;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin CompanyLocation
 */
final class LocationResource extends JsonResource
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
            'city' => $this->city,
            'zip_code' => $this->zip_code,
            'is_active' => $this->is_active,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,

//            'city' => CityResource::make($this->whenLoaded('city')),
            'state' => StateResource::make($this->whenLoaded('state')),
            'country' => CountryResource::make($this->whenLoaded('country')),
        ];
    }
}
