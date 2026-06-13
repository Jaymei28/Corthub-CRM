<?php

namespace App\Modules\Settings\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RoleController extends Controller
{
    /**
     * List all roles.
     */
    public function index(): Response
    {
        $roles = Role::withCount('users')
            ->orderBy('name')
            ->get()
            ->map(fn ($role) => [
                'id' => $role->id,
                'name' => $role->name,
                'users_count' => $role->users_count,
                'is_system' => in_array($role->name, ['super-admin', 'admin', 'manager', 'sales-rep', 'viewer']),
            ]);

        return Inertia::render('Settings/Roles/Index', [
            'roles' => $roles,
        ]);
    }

    /**
     * Edit a role's permissions.
     */
    public function edit(Role $role): Response
    {
        $permissions = Permission::orderBy('name')
            ->get(['id', 'name'])
            ->groupBy(fn ($p) => explode('.', $p->name)[0]);

        return Inertia::render('Settings/Roles/Edit', [
            'role' => [
                'id' => $role->id,
                'name' => $role->name,
                'permissions' => $role->permissions->pluck('name'),
                'is_system' => in_array($role->name, ['super-admin', 'admin']),
            ],
            'allPermissions' => $permissions,
        ]);
    }

    /**
     * Update a role's permissions.
     */
    public function update(Request $request, Role $role): RedirectResponse
    {
        // Prevent editing super-admin and admin roles
        if (in_array($role->name, ['super-admin', 'admin'])) {
            return back()->with('error', 'System roles cannot be modified.');
        }

        $validated = $request->validate([
            'permissions' => 'required|array',
            'permissions.*' => 'string|exists:permissions,name',
        ]);

        $role->syncPermissions($validated['permissions']);

        return back()->with('success', "Role '{$role->name}' permissions updated.");
    }
}
