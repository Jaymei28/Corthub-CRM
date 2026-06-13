<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Spatie\Permission\PermissionRegistrar;
use Symfony\Component\HttpFoundation\Response;

class SetPermissionsTeam
{
    /**
     * Handle an incoming request.
     *
     * Sets the Spatie Permission team context to the current tenant,
     * ensuring roles and permissions are scoped per-tenant.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $tenant = app()->bound('current.tenant')
            ? app('current.tenant')
            : null;

        if ($tenant) {
            // Set the team ID for Spatie Permission
            setPermissionsTeamId($tenant->id);

            // Clear the permission cache for this request to ensure
            // fresh permissions are loaded for the current tenant
            app(PermissionRegistrar::class)->forgetCachedPermissions();
        }

        return $next($request);
    }
}
