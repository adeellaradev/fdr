<?php

use App\Http\Controllers\Settings\AppearanceController;
use App\Http\Controllers\Settings\PasswordController;
use App\Http\Controllers\Settings\ProfileController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware(['auth'])->group(function () {
    Route::redirect('settings', '/settings/profile');

    Route::get('settings/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('settings/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('settings/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::get('settings/password', [PasswordController::class, 'edit'])->name('password.edit');
    Route::put('settings/password', [PasswordController::class, 'update'])->name('password.update');

    Route::get('settings/appearance', function () {
        return Inertia::render('settings/appearance');
    })->name('appearance');

    Route::get('settings/edit', [AppearanceController::class, 'edit'])->name('settings.edit');
    Route::put('settings/update', [AppearanceController::class, 'update'])->name('settings.update');

    Route::middleware(['check.permission'])->group(function () {

        Route::get('/settings/companies/create', function () {
            return Inertia::render('settings/create-company');
        })->name('companies.create');

        Route::get('/settings/companies', function () {
            return Inertia::render('settings/companies');
        })->name('companies.index');

        Route::get('/settings/users', function () {
            return Inertia::render('settings/users');
        })->name('users');

        Route::get('/settings/integrations', function () {
            return Inertia::render('settings/integrations');
        })->name('integrations');

        Route::get('/settings/module', function () {
            return Inertia::render('settings/module');
        })->name('module');

        Route::get('/settings/locations', function () {
            return Inertia::render('settings/locations');
        })->name('locations');

        Route::get('/settings/locations/{location}/edit', [\App\Http\Controllers\LocationController::class, 'edit'])->name('locations.edit');

        Route::get('/settings/3pl', function () {
            return Inertia::render('settings/fco-3pl');
        })->name('3pl');

        Route::get('/settings/roles', function () {
            return Inertia::render('settings/roles');
        })->name('roles');

        Route::get('/settings/roles/{role}/permissions', function ($role) {
            return Inertia::render('settings/permissions', ['role' => $role]);
        })->name('permissions');
    });
});
