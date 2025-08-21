<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Artisan;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role as SpatieRole;
use Spatie\Permission\PermissionRegistrar;

class PermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        Artisan::call('permissions:sync-from-routes');

        $skipPermissionsForAllRoles = [
            'roles.index', 'permissions.index', 'permissions.update', 'permissions', 'roles'
        ];

        $onlyAssignedTo3plRole = [
            'locations', 'locations.store',
        ];

        $onlyAssignedToBrandRole = [
            'fco-3pl.subscribe', 'fco-3pl.index', '3pl'
        ];

        $roles = SpatieRole::where('name', '!=', User::ROLE_SUPER_ADMIN)->get();

        $permissions = Permission::all();

        foreach ($roles as $role) {
            foreach ($permissions as $permission) {
                $permissionName = $permission->name;

                if (in_array($permissionName, $skipPermissionsForAllRoles)) {
                    continue;
                }

                if (in_array($permissionName, $onlyAssignedTo3plRole)) {
                    if ($role->name === '3pl') {
                        $role->givePermissionTo($permission);
                    }
                    continue;
                }

                if (in_array($permissionName, $onlyAssignedToBrandRole)) {
                    if ($role->name === 'brand') {
                        $role->givePermissionTo($permission);
                    }
                    continue;
                }

                $role->givePermissionTo($permission);
            }
        }
    }
}
