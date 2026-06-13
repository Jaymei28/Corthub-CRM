<?php

namespace App\Modules\Settings\Controllers;

use App\Models\CustomFieldDefinition;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CustomFieldController extends Controller
{
    use AuthorizesRequests;

    /**
     * List all custom fields for the tenant.
     */
    public function index(): Response
    {
        $this->authorize('viewAny', CustomFieldDefinition::class);

        $tenant = app('current.tenant');
        $customFields = CustomFieldDefinition::where('tenant_id', $tenant->id)
            ->orderBy('entity_type')
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('Settings/CustomFields', [
            'customFields' => $customFields,
        ]);
    }

    /**
     * Create a new custom field definition.
     */
    public function store(Request $request): RedirectResponse
    {
        $this->authorize('create', CustomFieldDefinition::class);

        $tenant = app('current.tenant');

        $validated = $request->validate([
            'entity_type' => ['required', 'string', Rule::in(['contact', 'company'])],
            'name' => [
                'required',
                'string',
                'max:100',
                'regex:/^[a-z0-9_]+$/', // snake_case only
                Rule::unique('custom_field_definitions')
                    ->where('tenant_id', $tenant->id)
                    ->where('entity_type', $request->entity_type),
            ],
            'label' => ['required', 'string', 'max:150'],
            'field_type' => ['required', 'string', Rule::in(['text', 'number', 'date', 'boolean', 'dropdown', 'multi_select', 'url', 'currency', 'textarea'])],
            'options' => ['nullable', 'array'],
            'default_value' => ['nullable', 'string'],
            'is_required' => ['boolean'],
            'is_visible' => ['boolean'],
            'visible_to_roles' => ['nullable', 'array'],
        ], [
            'name.regex' => 'The field name must be in snake_case (lowercase letters, numbers, and underscores only).',
            'name.unique' => 'A custom field with this name already exists for this record type.',
        ]);

        $validated['tenant_id'] = $tenant->id;

        // Auto-assign sort order at the end
        $maxSort = CustomFieldDefinition::where('tenant_id', $tenant->id)
            ->where('entity_type', $validated['entity_type'])
            ->max('sort_order');
        $validated['sort_order'] = $maxSort !== null ? $maxSort + 1 : 0;

        CustomFieldDefinition::create($validated);

        return redirect()->back()->with('success', 'Custom field created successfully.');
    }

    /**
     * Update an existing custom field definition.
     */
    public function update(Request $request, CustomFieldDefinition $customField): RedirectResponse
    {
        $this->authorize('update', $customField);

        $validated = $request->validate([
            'label' => ['required', 'string', 'max:150'],
            'options' => ['nullable', 'array'],
            'default_value' => ['nullable', 'string'],
            'is_required' => ['boolean'],
            'is_visible' => ['boolean'],
            'visible_to_roles' => ['nullable', 'array'],
        ]);

        $customField->update($validated);

        return redirect()->back()->with('success', 'Custom field updated successfully.');
    }

    /**
     * Delete a custom field definition.
     */
    public function destroy(CustomFieldDefinition $customField): RedirectResponse
    {
        $this->authorize('delete', $customField);

        $customField->delete();

        return redirect()->back()->with('success', 'Custom field deleted successfully.');
    }

    /**
     * Reorder custom fields.
     */
    public function reorder(Request $request): RedirectResponse
    {
        $this->authorize('create', CustomFieldDefinition::class);

        $tenant = app('current.tenant');
        $request->validate([
            'orders' => ['required', 'array'],
            'orders.*.id' => ['required', 'uuid', Rule::exists('custom_field_definitions', 'id')->where('tenant_id', $tenant->id)],
            'orders.*.sort_order' => ['required', 'integer'],
        ]);

        foreach ($request->orders as $order) {
            CustomFieldDefinition::where('id', $order['id'])
                ->where('tenant_id', $tenant->id)
                ->update(['sort_order' => $order['sort_order']]);
        }

        return redirect()->back()->with('success', 'Custom fields reordered successfully.');
    }
}
