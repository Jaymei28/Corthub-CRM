<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class CustomFieldValue extends Model
{
    use HasFactory, HasUuids, BelongsToTenant;

    protected $fillable = [
        'tenant_id',
        'field_definition_id',
        'entity_type',
        'entity_id',
        'value_text',
        'value_number',
        'value_date',
        'value_boolean',
        'value_json',
    ];

    protected $casts = [
        'value_number' => 'decimal:4',
        'value_boolean' => 'boolean',
        'value_json' => 'array',
    ];

    /**
     * Get the definition of this custom field.
     */
    public function definition(): BelongsTo
    {
        return $this->belongsTo(CustomFieldDefinition::class, 'field_definition_id');
    }

    /**
     * Get the owning model (entity).
     */
    public function entity(): MorphTo
    {
        return $this->morphTo();
    }

    /**
     * Get the typed value dynamically based on the field definition.
     */
    public function getValueAttribute(): mixed
    {
        $definition = $this->definition;
        if (!$definition) {
            return $this->value_text;
        }

        switch ($definition->field_type) {
            case 'number':
            case 'currency':
                return $this->value_number !== null ? (float) $this->value_number : null;
            case 'date':
                return $this->value_date;
            case 'boolean':
                return $this->value_boolean;
            case 'multi_select':
                return $this->value_json;
            case 'dropdown':
                return $this->value_json ?? $this->value_text;
            default:
                return $this->value_text;
        }
    }

    /**
     * Set the typed value based on the field definition.
     */
    public function setValueAttribute(mixed $value): void
    {
        $definition = $this->definition;
        if (!$definition) {
            $this->attributes['value_text'] = (string) $value;
            return;
        }

        // Reset all value columns first
        $this->value_text = null;
        $this->value_number = null;
        $this->value_date = null;
        $this->value_boolean = null;
        $this->value_json = null;

        switch ($definition->field_type) {
            case 'number':
            case 'currency':
                $this->value_number = $value !== null ? (float) $value : null;
                break;
            case 'date':
                $this->value_date = $value;
                break;
            case 'boolean':
                $this->value_boolean = (bool) $value;
                break;
            case 'multi_select':
                $this->value_json = $value;
                break;
            case 'dropdown':
                if (is_array($value)) {
                    $this->value_json = $value;
                } else {
                    $this->value_text = $value !== null ? (string) $value : null;
                }
                break;
            default:
                $this->value_text = $value !== null ? (string) $value : null;
                break;
        }
    }
}
