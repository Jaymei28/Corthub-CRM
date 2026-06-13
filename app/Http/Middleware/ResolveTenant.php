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

        // Skip tenant resolution for the main app domain (signup/marketing)
        if (!$subdomain || $subdomain === 'app' || $subdomain === 'www') {
            return $next($request);
        }

        // Resolve tenant from subdomain (with Redis cache)
        $tenant = $this->resolveTenant($subdomain);

        if (!$tenant) {
            abort(404, 'Workspace not found.');
        }

        if (!$tenant->is_active) {
            abort(403, 'This workspace has been deactivated.');
        }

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

        return $next($request);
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
