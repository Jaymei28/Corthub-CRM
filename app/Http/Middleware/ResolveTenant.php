<?php

namespace App\Http\Middleware;

use App\Models\Tenant;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Symfony\Component\HttpFoundation\Response;

class ResolveTenant
{
    /**
     * Handle an incoming request.
     *
     * Resolves the tenant from the subdomain and binds it to the container.
     * The resolved tenant is cached in Redis for 5 minutes to avoid DB lookups.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $subdomain = $this->extractSubdomain($request);

        // If no subdomain (e.g. localhost in dev), try to resolve from authenticated user
        if (!$subdomain || $subdomain === 'app' || $subdomain === 'www') {
            return $this->resolveFromAuthenticatedUser($request, $next);
        }

        // Resolve tenant from subdomain (with Redis cache)
        $tenant = $this->resolveTenant($subdomain);

        if (!$tenant) {
            abort(404, 'Workspace not found.');
        }

        if (!$tenant->is_active) {
            abort(403, 'This workspace has been deactivated.');
        }

        $this->bindTenant($tenant);

        return $next($request);
    }

    /**
     * When no subdomain is detected (local dev / direct IP access),
     * fall back to the authenticated user's tenant.
     */
    protected function resolveFromAuthenticatedUser(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && $user->tenant_id) {
            $tenant = Cache::remember(
                "tenant:id:{$user->tenant_id}",
                now()->addMinutes(5),
                fn () => Tenant::find($user->tenant_id)
            );

            if ($tenant && $tenant->is_active) {
                $this->bindTenant($tenant);
            }
        }

        return $next($request);
    }

    /**
     * Bind a tenant to the service container and share with Inertia.
     */
    protected function bindTenant(Tenant $tenant): void
    {
        // Bind the tenant to the service container
        app()->instance('current.tenant', $tenant);

        // Share tenant with all Inertia responses
        inertia()->share('tenant', [
            'id' => $tenant->id,
            'name' => $tenant->name,
            'slug' => $tenant->slug,
            'logo_url' => $tenant->logo_url,
            'plan' => $tenant->plan,
            'settings' => $tenant->settings,
        ]);
    }

    /**
     * Extract the subdomain from the request.
     */
    protected function extractSubdomain(Request $request): ?string
    {
        $host = $request->getHost();
        $appDomain = config('app.domain', 'corthub.localhost');

        // Check if the host ends with the app domain
        if (!str_ends_with($host, $appDomain)) {
            // Try to match by custom domain
            return $this->resolveByCustomDomain($host);
        }

        // Extract subdomain by removing the app domain
        $subdomain = str_replace('.' . $appDomain, '', $host);

        // If no subdomain (bare domain), return null
        if ($subdomain === $host || empty($subdomain)) {
            return null;
        }

        return $subdomain;
    }

    /**
     * Resolve tenant by slug (cached).
     */
    protected function resolveTenant(string $slug): ?Tenant
    {
        return Cache::remember(
            "tenant:slug:{$slug}",
            now()->addMinutes(5),
            fn () => Tenant::where('slug', $slug)->first()
        );
    }

    /**
     * Try to resolve a tenant by custom domain.
     */
    protected function resolveByCustomDomain(string $domain): ?string
    {
        $tenant = Cache::remember(
            "tenant:domain:{$domain}",
            now()->addMinutes(5),
            fn () => Tenant::where('domain', $domain)->first()
        );

        if ($tenant) {
            app()->instance('current.tenant', $tenant);
            return $tenant->slug;
        }

        return null;
    }
}
