<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CustomFieldDefinition extends Model
{
    use HasFactory, HasUuids, BelongsToTenant;

    protected $fillable = [
        'tenant_id',
        'entity_type',
        'name',
        'label',
        'field_type',
        'options',
        'default_value',
        'is_required',
        'is_visible',
        'visible_to_roles',
        'sort_order',
    ];

    protected $casts = [
        'options' => 'array',
        'visible_to_roles' => 'array',
        'is_required' => 'boolean',
        'is_visible' => 'boolean',
        'sort_order' => 'integer',
    ];

    /**
     * Get all values stored for this custom field definition.
     */
    public function values(): HasMany
    {
        return $this->hasMany(CustomFieldValue::class, 'field_definition_id');
    }
}
