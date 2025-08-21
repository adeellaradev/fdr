<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Permission as SpatiePermission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Role as SpatieRole;

final class RolePermissionController extends Controller
{
    public function index(): JsonResponse
    {
        $role = SpatieRole::findById(request('role_id'));

        $permissions = SpatiePermission::all()->map(function ($perm) {
            return [
                'name' => $perm->name,
                'display' => Str::of($perm->name)->replace('.', ' ')->title(),
            ];
        })->groupBy(function ($perm) {
            return Str::before($perm['name'], '.');
        });

        return response()->json([
            'role' => [
                'id' => $role->id,
                'name' => $role->name,
                'permissions' => $role->permissions->pluck('name'),
            ],
            'permissions' => $permissions,
        ]);
    }

    public function roles(): JsonResponse
    {
        $roles = SpatieRole::query()->where('name', '!=', User::ROLE_SUPER_ADMIN)->get(['id', 'name']);

        return response()->json($roles);
    }

    public function update(Request $request, Role $role)
    {
        $validated = $request->validate([
            'name' => 'required|string'
        ]);

        $role->update($validated);

        return back();
    }

    public function updatePermissions(Request $request, SpatieRole $role): JsonResponse
    {
        $permissions = $request->input('permissions', []);

        $role->syncPermissions($permissions);

        return response()->json(['success' => true, 'message' => 'Permissions updated successfully!']);
    }
}
