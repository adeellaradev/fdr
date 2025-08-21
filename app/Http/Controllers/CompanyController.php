<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\StoreCompanyRequest;
use App\Models\City;
use App\Models\Company;
use App\Models\State;
use App\Models\User;
use App\Notifications\CompanyEmailVerification;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;

final class CompanyController extends Controller
{
    public function index()
    {
        $companies = Auth::user()?->companies;

        if ($companies->isNotEmpty()) {
            $companies->load('parent');
        }

        return response()->json($companies);
    }


    public function users()
    {
        $user = Auth::user();
        $selectedCompany = $user?->selectedCompany();

        if (!$selectedCompany) {
            return response()->json([]);
        }

        $users = $selectedCompany->users()
            ->where('id', '!=', $user->id)
            ->with(['roles:id,name'])
            ->get();

        return response()->json($users);
    }

    public function inviteUser(Request $request, $companyId)
    {
        $validated = $request->validate([
            'first_name'     => 'required|string|max:255',
            'last_name'     => 'required|string|max:255',
            'email'    => 'required|string|email|max:255|unique:users',
            'role_id'    => 'required|numeric|exists:roles,id'
        ]);

        $token = Str::random(64);

        $user = DB::transaction(function () use ($validated, $companyId, $token) {
            $user = User::create([
                'first_name' => $validated['first_name'],
                'last_name' => $validated['last_name'],
                'email' => $validated['email'],
                'password' => Hash::make('password'),
            ]);

            $user->assignRole(Role::findById($validated['role_id']));

            $user->companies()->attach($companyId, [
                'verification_token' => $token,
            ]);

            return $user;
        });

        $company = Company::findOrFail($companyId);
        $user->notify(new CompanyEmailVerification($company->name, $token));

        return back()->with([
            'success' => true,
            'message' => 'User created successfully',
            'user'    => $user,
        ]);
    }

    public function updateRole(Request $request, User $user)
    {
        $validated = $request->validate([
            'role_id'    => 'required|numeric|exists:roles,id'
        ]);

        $user->syncRoles(Role::findById($validated['role_id']));

        return back()->with('message', 'User role has been changed.');
    }

    public function store(StoreCompanyRequest $request)
    {
        $validated = $request->validated();

        $user = Auth::user();

        $company = $user->companies()->create(Arr::except($validated, ['image', 'packing_slip_logo']));

        if (! $user->companies()->where('is_selected', true)->exists()) {
            $company->markAsSelected();
        }

        if ($request->hasFile('image')) {
            $company->addMediaFromRequest('image')->toMediaCollection('logos');
        }

        if ($request->hasFile('packing_slip_logo')) {
            $company->addMediaFromRequest('packing_slip_logo')->toMediaCollection('slip_logos');
        }

        return redirect()->route('companies.index')->with('success', 'Company details updated!');
    }

    public function select(Request $request, Company $company)
    {
        $user = $request->user();

        if (! $user->companies()->where('id', $company->id)->exists() ) {
            return response()->json(['message' => 'You do not have access to this company.'], 403);
        }

        DB::transaction(function () use ($user, $company) {
            $user->companies()->update(['is_selected' => false]);

            $company->markAsSelected();
        });

        return response()->noContent();
    }
}
