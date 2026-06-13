<?php

namespace App\Modules\Settings\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Inertia\Inertia;
use Inertia\Response;

class WorkspaceController extends Controller
{
    /**
     * Show workspace settings.
     */
    public function edit(Request $request): Response
    {
        $tenant = app('current.tenant');

        return Inertia::render('Settings/Workspace', [
            'workspace' => [
                'id' => $tenant->id,
                'name' => $tenant->name,
                'slug' => $tenant->slug,
                'logo_url' => $tenant->logo_url,
                'plan' => $tenant->plan,
                'settings' => $tenant->settings,
                'trial_ends_at' => $tenant->trial_ends_at?->toISOString(),
                'on_trial' => $tenant->onTrial(),
                'url' => $tenant->url,
            ],
        ]);
    }

    /**
     * Update workspace settings.
     */
    public function update(Request $request): RedirectResponse
    {
        $tenant = app('current.tenant');

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'timezone' => 'nullable|string|timezone',
            'currency' => 'nullable|string|max:10',
            'date_format' => 'nullable|string|max:20',
            'logo' => 'nullable|image|mimes:jpg,jpeg,png,svg,webp|max:2048',
        ]);

        // Update tenant name
        $tenant->name = $validated['name'];

        // Update settings
        if ($validated['timezone'] ?? null) {
            $tenant->setSetting('timezone', $validated['timezone']);
        }
        if ($validated['currency'] ?? null) {
            $tenant->setSetting('currency', $validated['currency']);
        }
        if ($validated['date_format'] ?? null) {
            $tenant->setSetting('date_format', $validated['date_format']);
        }

        // Handle logo upload
        if ($request->hasFile('logo')) {
            if ($tenant->logo_path) {
                \Storage::disk('s3')->delete($tenant->logo_path);
            }
            $path = $request->file('logo')->store("tenants/{$tenant->id}/branding", 's3');
            $tenant->logo_path = $path;
        }

        $tenant->save();

        // Clear tenant cache
        \Cache::forget("tenant:slug:{$tenant->slug}");

        return back()->with('success', 'Workspace settings updated.');
    }
}
