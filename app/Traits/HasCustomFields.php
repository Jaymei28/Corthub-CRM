<?php

namespace App\Traits;

use App\Models\CustomFieldDefinition;
use App\Models\CustomFieldValue;
use Illuminate\Database\Eloquent\Relations\MorphMany;

trait HasCustomFields
{
    protected static ?array $customFieldDefinitionsCache = null;
    protected array $dirtyCustomFields = [];

    /**
     * Boot the trait.
     */
    public static function bootHasCustomFields(): void
    {
        static::saved(function ($model) {
            $model->saveDirtyCustomFields();
        });
    }

    /**
     * Get all custom field values for the model.
     */
    public function customFieldValues(): MorphMany
    {
        return $this->morphMany(CustomFieldValue::class, 'entity');
    }

    /**
     * Get the entity type for custom fields (contact, company, deal, etc.).
     */
    protected function getCustomFieldEntityType(): string
    {
        return strtolower(class_basename($this));
    }

    /**
     * Get custom field definitions for this entity type.
     */
    protected function getCustomFieldDefinitions()
    {
        $tenant = app()->bound('current.tenant') ? app('current.tenant') : null;
        if (!$tenant) {
            return collect();
        }

        $entityType = $this->getCustomFieldEntityType();
        $cacheKey = "{$tenant->id}:{$entityType}";

        if (!isset(static::$customFieldDefinitionsCache[$cacheKey])) {
            static::$customFieldDefinitionsCache[$cacheKey] = CustomFieldDefinition::where('tenant_id', $tenant->id)
                ->where('entity_type', $entityType)
                ->orderBy('sort_order')
                ->get()
                ->keyBy('name');
        }

        return static::$customFieldDefinitionsCache[$cacheKey];
    }

    /**
     * Determine if a key is a custom field.
     */
    protected function isCustomField(string $key): bool
    {
        // Don't intercept standard fields or loaded relationships/methods
        if (in_array($key, $this->getFillable()) || 
            array_key_exists($key, $this->attributes) || 
            method_exists($this, $key)) {
            return false;
        }

        return $this->getCustomFieldDefinitions()->has($key);
    }

    /**
     * Get a custom field value.
     */
    protected function getCustomFieldValue(string $key)
    {
        $definition = $this->getCustomFieldDefinitions()->get($key);
        if (!$definition) {
            return null;
        }

        // Check if values relation is loaded to avoid N+1 queries
        if ($this->relationLoaded('customFieldValues')) {
            $valueModel = $this->customFieldValues->first(fn ($val) => $val->field_definition_id === $definition->id);
        } else {
            $valueModel = $this->customFieldValues()->where('field_definition_id', $definition->id)->first();
        }

        return $valueModel ? $valueModel->value : $definition->default_value;
    }

    /**
     * Save any dirty custom fields to the database.
     */
    public function saveDirtyCustomFields(): void
    {
        if (empty($this->dirtyCustomFields)) {
            return;
        }

        foreach ($this->dirtyCustomFields as $key => $value) {
            $definition = $this->getCustomFieldDefinitions()->get($key);
            if (!$definition) {
                continue;
            }

            $valueModel = $this->customFieldValues()->firstOrNew([
                'field_definition_id' => $definition->id,
            ]);

            $valueModel->tenant_id = $this->tenant_id;
            $valueModel->value = $value;
            $valueModel->save();
        }

        $this->dirtyCustomFields = [];
        $this->unsetRelation('customFieldValues');
    }

    /**
     * Override getAttribute to support custom fields.
     */
    public function getAttribute($key)
    {
        if (array_key_exists($key, $this->dirtyCustomFields)) {
            return $this->dirtyCustomFields[$key];
        }

        if ($this->isCustomField($key)) {
            return $this->getCustomFieldValue($key);
        }

        return parent::getAttribute($key);
    }

    /**
     * Override setAttribute to support custom fields.
     */
    public function setAttribute($key, $value)
    {
        if ($this->isCustomField($key)) {
            $this->dirtyCustomFields[$key] = $value;
            return $this;
        }

        return parent::setAttribute($key, $value);
    }

    /**
     * Override toArray to merge custom fields into the model array.
     */
    public function toArray()
    {
        $array = parent::toArray();

        foreach ($this->getCustomFieldDefinitions() as $name => $definition) {
            $array[$name] = $this->getAttribute($name);
        }

        return $array;
    }
}
