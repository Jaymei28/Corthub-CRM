<?php

namespace App\Traits;

use App\Models\Tenant;
use App\Scopes\TenantScope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Trait BelongsToTenant
 *
 * Apply this trait to any model that should be scoped to a tenant.
 * It automatically:
 * - Adds the TenantScope global scope (filters all queries by tenant_id)
 * - Sets tenant_id on creating (auto-assign current tenant)
 * - Provides a tenant() relationship
 * - Prevents cross-tenant record access
 */
trait BelongsToTenant
{
    /**
     * Boot the trait.
     */
    public static function bootBelongsToTenant(): void
    {
        // Add the global scope to automatically filter by tenant
        static::addGlobalScope(new TenantScope());

        // Auto-assign tenant_id when creating a new record
        static::creating(function (Model $model) {
            if (!$model->tenant_id) {
                $tenant = app()->bound('current.tenant')
                    ? app('current.tenant')
                    : null;

                if ($tenant) {
                    $model->tenant_id = $tenant->id;
                }
            }
        });
    }

    /**
     * Get the tenant that owns this record.
     */
    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    /**
     * Scope query to a specific tenant (bypass global scope).
     */
    public function scopeForTenant($query, string $tenantId)
    {
        return $query->withoutGlobalScope(TenantScope::class)
            ->where('tenant_id', $tenantId);
    }

    /**
     * Check if this record belongs to the current tenant.
     */
    public function belongsToCurrentTenant(): bool
    {
        $tenant = app()->bound('current.tenant')
            ? app('current.tenant')
            : null;

        return $tenant && $this->tenant_id === $tenant->id;
    }
}
