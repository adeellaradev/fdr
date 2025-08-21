<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Company;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class Fco3plController extends Controller
{
    public function index(): JsonResponse
    {
        $companies = Company::query()->where('role', '3pl')->get(['id', 'name', 'fco_3pl_id']);

        return response()->json($companies);
    }

    public function subscribe(Request $request, $companyId): JsonResponse
    {
        $user = $request->user();

        $currentUserCompany = $user?->selectedCompany();

        if ( ! $currentUserCompany ) {
            return response()->json(['message' => 'Company not found'], 404);
        }

        $currentUserCompany->update([ 'fco_3pl_id' => $companyId ]);

        return response()->json(['message' => 'Subscribed successfully']);
    }
}
