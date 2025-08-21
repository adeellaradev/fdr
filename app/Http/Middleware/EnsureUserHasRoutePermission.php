<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

final class EnsureUserHasRoutePermission
{
    /**
     * Handle an incoming request.
     *
     * @param \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response) $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (Auth::check()) {

            /** @var User $user */
            $user = Auth::user();

            $currentRoute = $request->route()?->getName();

            if (
                $currentRoute &&
                ! $user->hasRole('super_admin') &&
                ! $user->getAllPermissions()?->pluck('name')->containsStrict($currentRoute)
            ) {
                abort(403, 'Unauthorized');
            }
        }

        return $next($request);
    }
}
