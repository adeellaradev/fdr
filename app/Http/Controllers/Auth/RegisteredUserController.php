<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class RegisteredUserController extends Controller
{
    /**
     * Show the registration page.
     */
    public function create(): Response
    {
        return Inertia::render('auth/register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws \Illuminate\Validation\ValidationException|\Throwable
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate(self::validationRules());

        $user = self::createUserAndCompany($request);

        event(new Registered($user));

        Auth::login($user);

        return redirect()->intended(route('dashboard', absolute: false));
    }

    /**
     * @throws \Throwable
     */
    public static function createUserAndCompany(Request $request)
    {
        return DB::transaction(function () use ($request) {

            $company = Company::create([
                'name' => $request->company_name,
                'role' => $request->role,
                'brand' => 'Other',
                'is_selected' => true,
            ]);

            $user = $company->users()
                ->create([
                    'first_name' => $request->first_name,
                    'last_name' => $request->last_name,
                    'email' => $request->email,
                    'password' => Hash::make($request->password),
                ]);

            $user->assignRole(Role::findByName($request->role));

            return $user;
        });
    }

    public static function validationRules()
    {
        return [
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:' . User::class,
            'company_name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('companies', 'name'),
            ],
            'role' => 'required|string|max:255|exists:roles,name',
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ];
    }
}
