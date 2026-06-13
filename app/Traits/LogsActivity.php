<?php

namespace App\Traits;

use App\Models\Activity;
use Illuminate\Support\Facades\Auth;

trait LogsActivity
{
    /**
     * Boot the trait and register Eloquent event listeners.
     */
    public static function bootLogsActivity(): void
    {
        static::created(function ($model) {
            $model->logActivity('create', $model->getActivitySubject('created'));
        });

        static::updated(function ($model) {
            $dirty = $model->getDirty();
            // Remove common timestamp fields
            unset($dirty['updated_at'], $dirty['created_at']);
            
            if (empty($dirty)) {
                return;
            }

            // Specific log for lead status change
            if (array_key_exists('lead_status', $dirty)) {
                $old = $model->getOriginal('lead_status');
                $new = $model->lead_status;
                $model->logActivity('status_change', "Lead status updated to " . ucfirst($new), "Status changed from '{$old}' to '{$new}'.");
                return;
            }

            // Generic field changes logging
            $changes = [];
            foreach ($dirty as $field => $newValue) {
                $oldValue = $model->getOriginal($field);
                
                // Skip arrays, passwords, or token fields
                if (is_array($oldValue) || is_array($newValue) || in_array($field, ['password', 'remember_token'])) {
                    continue;
                }
                
                $fieldName = ucwords(str_replace('_', ' ', $field));
                $changes[] = "{$fieldName}: '{$oldValue}' → '{$newValue}'";
            }

            if (!empty($changes)) {
                $model->logActivity('field_change', $model->getActivitySubject('updated'), implode("\n", $changes));
            }
        });
    }

    /**
     * Create an activity record for the model.
     */
    protected function logActivity(string $type, string $subject, ?string $body = null): void
    {
        // Avoid error if no tenant is set
        $tenantId = $this->tenant_id ?? (app()->bound('current.tenant') ? app('current.tenant')->id : null);
        
        if (!$tenantId) {
            return;
        }

        Activity::create([
            'tenant_id' => $tenantId,
            'user_id' => Auth::id(),
            'type' => $type,
            'subject' => $subject,
            'body' => $body,
            'activitable_type' => static::class,
            'activitable_id' => $this->id,
        ]);
    }

    /**
     * Generate standard subject line.
     */
    protected function getActivitySubject(string $action): string
    {
        $className = class_basename($this);
        return "{$className} {$action}";
    }
}
