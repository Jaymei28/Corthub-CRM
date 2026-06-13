<?php

namespace App\Modules\Settings\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class UserManagementController extends Controller
{
    /**
     * List all users in the current tenant.
     */
    public function index(Request $request): Response
    {
        $users = User::query()
            ->with('roles')
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('first_name', 'ilike', "%{$search}%")
                      ->orWhere('last_name', 'ilike', "%{$search}%")
                      ->orWhere('email', 'ilike', "%{$search}%");
                });
            })
            ->orderBy('created_at', 'desc')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Settings/Users/Index', [
            'users' => $users,
            'filters' => $request->only('search'),
        ]);
    }

    /**
     * Show the invite user form.
     */
    public function create(): Response
    {
        $roles = Role::orderBy('name')->get(['id', 'name']);

        return Inertia::render('Settings/Users/Invite', [
            'roles' => $roles,
        ]);
    }

    /**
     * Invite a new user to the tenant.
     */
    public function store(Request $request): RedirectResponse
    {
        $tenant = app('current.tenant');

        $validated = $request->validate([
            'first_name' => 'required|string|max:100',
            'last_name' => 'required|string|max:100',
            'email' => [
                'required',
                'email',
                'max:255',
                // Unique within this tenant only
                function ($attribute, $value, $fail) use ($tenant) {
                    $exists = User::where('tenant_id', $tenant->id)
                        ->where('email', $value)
                        ->exists();
                    if ($exists) {
                        $fail('A user with this email already exists in this workspace.');
                    }
                },
            ],
            'role' => 'required|string|exists:roles,name',
        ]);

        // Generate a temporary password (user will be prompted to change)
        $temporaryPassword = Str::random(16);

        $user = User::create([
            'tenant_id' => $tenant->id,
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'],
            'email' => $validated['email'],
            'password' => Hash::make($temporaryPassword),
        ]);

        $user->assignRole($validated['role']);

        // TODO: Send invitation email with temporary password or invite link

        return redirect()
            ->route('settings.users.index')
            ->with('success', "Invitation sent to {$validated['email']}.");
    }

    /**
     * Toggle a user's active status (activate/deactivate).
     */
    public function toggleActive(Request $request, User $user): RedirectResponse
    {
        // Prevent deactivating yourself
        if ($user->id === $request->user()->id) {
            return back()->with('error', 'You cannot deactivate your own account.');
        }

        $user->update(['is_active' => !$user->is_active]);

        $status = $user->is_active ? 'activated' : 'deactivated';

        return back()->with('success', "{$user->full_name} has been {$status}.");
    }
}
