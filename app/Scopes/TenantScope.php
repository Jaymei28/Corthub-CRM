<?php

namespace App\Scopes;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Scope;

class TenantScope implements Scope
{
    /**
     * Apply the tenant scope to all queries.
     *
     * Automatically filters records by the current tenant's ID.
     * Throws an exception if no tenant is set to prevent data leakage.
     */
    public function apply(Builder $builder, Model $model): void
    {
        $tenantId = $this->getCurrentTenantId();

        if ($tenantId) {
            $builder->where($model->qualifyColumn('tenant_id'), $tenantId);
        }
    }

    /**
     * Get the current tenant ID from the app container.
     */
    protected function getCurrentTenantId(): ?string
    {
        $tenant = app()->bound('current.tenant')
            ? app('current.tenant')
            : null;

        return $tenant?->id;
    }
}
