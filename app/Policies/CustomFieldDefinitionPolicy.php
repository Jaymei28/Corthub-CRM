<?php

namespace App\Policies;

use App\Models\CustomFieldDefinition;
use App\Models\User;

class CustomFieldDefinitionPolicy
{
    /**
     * Determine whether the user can view any custom fields.
     */
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo('settings.view') || $user->hasPermissionTo('settings.manage');
    }

    /**
     * Determine whether the user can create a custom field.
     */
    public function create(User $user): bool
    {
        return $user->hasPermissionTo('settings.manage');
    }

    /**
     * Determine whether the user can update the custom field.
     */
    public function update(User $user, CustomFieldDefinition $customFieldDefinition): bool
    {
        return $user->hasPermissionTo('settings.manage') && $customFieldDefinition->tenant_id === $user->tenant_id;
    }

    /**
     * Determine whether the user can delete the custom field.
     */
    public function delete(User $user, CustomFieldDefinition $customFieldDefinition): bool
    {
        return $user->hasPermissionTo('settings.manage') && $customFieldDefinition->tenant_id === $user->tenant_id;
    }
}
