<?php

declare(strict_types=1);

namespace Database\Seeders;

use \Spatie\Permission\Models\Role as SpatieRole;
use Illuminate\Database\Seeder;

final class RoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $roles = [
            'super_admin',
            'user',
            'brand',
            '3pl',
        ];

        foreach ($roles as $role) {
            SpatieRole::query()
                ->updateOrCreate(
                    [
                        'name' => $role
                    ]
                );
        }
    }
}
