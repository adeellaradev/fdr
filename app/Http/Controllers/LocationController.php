<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\LocationRequest;
use App\Http\Resources\LocationResource;
use App\Models\Company;
use App\Models\CompanyLocation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

final class LocationController extends Controller
{
    public function index(): JsonResource
    {
        $company = Auth::user()?->selectedCompany();

        LocationResource::withoutWrapping();

        if (! $company) {
            return LocationResource::collection(collect());
        }

        $targetCompanyId = $company->fco_3pl_id ?: $company->id;

        $targetCompany = Company::query()
            ->with([
                'locations.state:id,name',
                'locations.country:id,name',
            ])->findOrFail($targetCompanyId);

        LocationResource::withoutWrapping();

        return LocationResource::collection($targetCompany->locations);
    }

    public function store(LocationRequest $request, Company $company): RedirectResponse
    {
        $location = $company->locations()->create($request->validated());

        if ($company->locations()->count() === 1) {
            $location->markAsActive();
        }

        return back()->with('message', 'location created successfully.');
    }

    public function edit(CompanyLocation $location)
    {
        return Inertia::render('settings/edit-location', [
            'location' => $location
        ]);
    }

    public function update(LocationRequest $request, CompanyLocation $location)
    {
        $location->update($request->validated());

        return to_route('locations')->with('success', 'Location updated successfully.');
    }

    public function select(Request $request, CompanyLocation $companyLocation): Response
    {
        $companyLocation->markAsActive();

        return response()->noContent();
    }
}
