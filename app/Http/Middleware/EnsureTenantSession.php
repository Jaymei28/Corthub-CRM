<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureTenantSession
{
    /**
     * Handle an incoming request.
     *
     * Ensures that authenticated requests within a tenant context
     * belong to the correct tenant. Prevents a user from accessing
     * a different tenant's subdomain if they're logged in elsewhere.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $tenant = app()->bound('current.tenant')
            ? app('current.tenant')
            : null;

        if ($tenant && $request->user()) {
            // Verify the authenticated user belongs to this tenant
            if ($request->user()->tenant_id !== $tenant->id) {
                auth()->logout();
                $request->session()->invalidate();
                $request->session()->regenerateToken();

                return redirect()->route('login')
                    ->with('error', 'You do not have access to this workspace.');
            }
        }

        return $next($request);
    }
}
