<?php

namespace App\Modules\Auth\Controllers;

use App\Models\Tenant;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Show the registration page.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Register');
    }

    /**
     * Handle a registration request.
     *
     * Creates both a new tenant (workspace) AND a new user (admin).
     */
    public function store(Request $request): \Symfony\Component\HttpFoundation\Response
    {
        $request->validate([
            'first_name' => 'required|string|max:100',
            'last_name' => 'required|string|max:100',
            'email' => 'required|string|lowercase|email|max:255',
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'company_name' => 'required|string|max:255',
            'company_slug' => [
                'required',
                'string',
                'max:100',
                'alpha_dash:ascii',
                'unique:tenants,slug',
            ],
        ], [
            'company_slug.unique' => 'This workspace URL is already taken.',
            'company_slug.alpha_dash' => 'Workspace URL can only contain letters, numbers, dashes, and underscores.',
        ]);

        // Wrap in a transaction to ensure atomicity
        $user = DB::transaction(function () use ($request) {
            // Create the tenant
            $tenant = Tenant::create([
                'name' => $request->company_name,
                'slug' => Str::lower($request->company_slug),
                'settings' => Tenant::DEFAULT_SETTINGS,
                'plan' => 'trial',
                'trial_ends_at' => now()->addDays(14),
            ]);

            // Bind tenant for the BelongsToTenant trait
            app()->instance('current.tenant', $tenant);

            // Create the admin user
            $user = User::create([
                'tenant_id' => $tenant->id,
                'first_name' => $request->first_name,
                'last_name' => $request->last_name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
            ]);

            // Set the Spatie Permission team context
            setPermissionsTeamId($tenant->id);

            // Assign admin role
            $user->assignRole('admin');

            // Seed default roles and permissions for this tenant
            $this->seedTenantDefaults($tenant);

            return $user;
        });

        event(new Registered($user));
        Auth::login($user);

        // Redirect to the tenant's subdomain
        $tenant = $user->tenant;
        return Inertia::location($tenant->url . '/dashboard');
    }

    /**
     * Seed default roles and permissions for a new tenant.
     */
    protected function seedTenantDefaults(Tenant $tenant): void
    {
        // The admin role was already created by the seeder (global).
        // Additional tenant-specific setup can go here.
        // For example: create default pipeline, default email templates, etc.
    }
}
