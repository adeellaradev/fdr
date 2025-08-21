<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Models\Settings;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AppearanceController extends Controller
{
    public function edit(): JsonResponse
    {
        $settings = Auth::user()->settings()->first();

        return response()->json([
            'primary_color' => $settings?->primary_color,
            'secondary_color' => $settings?->secondary_color,
            'dark_primary_color' => $settings?->dark_primary_color,
            'dark_secondary_color' => $settings?->dark_secondary_color,
        ]);
    }

    public function update(Request $request)
    {
        $request->validate([
            'primary_color' => 'nullable|string|regex:/^#[a-fA-F0-9]{6}$/',
            'secondary_color' => 'nullable|string|regex:/^#[a-fA-F0-9]{6}$/',
            'dark_primary_color' => 'nullable|string|regex:/^#[a-fA-F0-9]{6}$/',
            'dark_secondary_color' => 'nullable|string|regex:/^#[a-fA-F0-9]{6}$/',
        ]);

        $user = Auth::user();

        $user->settings()->updateOrCreate(
            ['user_id' => $user->id],
            [
                'primary_color' => $request->primary_color,
                'secondary_color' => $request->secondary_color,
                'dark_primary_color' => $request->dark_primary_color,
                'dark_secondary_color' => $request->dark_secondary_color,
            ]
        );

        return back();
    }
}
