<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Resources\CityResource;
use App\Http\Resources\CountryResource;
use App\Http\Resources\StateResource;
use App\Models\Country;
use App\Models\State;
use App\Models\City;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

final class WorldController extends Controller
{
    /**
     * GET /countries
     */
    public function countries(Request $request): JsonResource
    {
        $countries = Country::query()
            ->when($request->boolean('all') !== true, fn(Builder $q) => $q->active())
            ->orderBy('name')
            ->get(['id', 'name', 'iso_code2', 'iso_code3', 'status']);

        CountryResource::withoutWrapping();

        return CountryResource::collection($countries);
    }

    /**
     * GET /countries/{country_id}/states
     * Return states for a country (404 if country not found).
     */
    public function states(Request $request, int $country_id): JsonResource
    {
        // Ensure country exists (and active unless ?all=1)
        $country = Country::query()
            ->when($request->boolean('all') !== true, fn(Builder $q) => $q->active())
            ->findOrFail($country_id, ['id']);

        $states = State::query()
            ->where('country_id', $country->id)
            ->when($request->boolean('all') !== true, fn(Builder $que) => $que->active())
            ->orderBy('name')
            ->get([
                'id',
                'name',
                'code',
                'status',
            ]);

        StateResource::withoutWrapping();

        return StateResource::collection($states);
    }

    /**
     * GET /countries/{country_id}/states/{state_id}/cities
     * Return cities for a state within the given country (404 if mismatch).
     */
    public function cities(Request $request, int $country_id, int $state_id): JsonResource
    {
        // Validate the state belongs to the given country (and is active unless ?all=1)
        $state = State::query()
            ->where('id', $state_id)
            ->where('country_id', $country_id)
            ->when($request->boolean('all') !== true, fn($q) => $q->active())
            ->firstOrFail(['id']);

        $cities = City::query()
            ->where('state_id', $state->id)
            ->when($request->boolean('all') !== true, fn($q) => $q->active())
            ->orderBy('name')
            ->get([
                'id',
                'name',
                'status',
            ]);

        CityResource::withoutWrapping();

        return CityResource::collection($cities);
    }
}
