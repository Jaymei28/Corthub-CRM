<?php

namespace Tests\Feature;

use App\Models\Contact;
use App\Models\CustomFieldDefinition;
use App\Models\Tenant;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CustomFieldsTest extends TestCase
{
    use RefreshDatabase;

    protected Tenant $tenant;

    protected function setUp(): void
    {
        parent::setUp();

        $this->tenant = Tenant::create([
            'name' => 'Acme Corp',
            'slug' => 'acme',
            'settings' => Tenant::DEFAULT_SETTINGS,
            'plan' => 'trial',
        ]);

        app()->instance('current.tenant', $this->tenant);
    }

    public function test_custom_fields_can_be_defined_and_saved_on_contact(): void
    {
        // Define a custom field for contacts
        $definition = CustomFieldDefinition::create([
            'tenant_id' => $this->tenant->id,
            'entity_type' => 'contact',
            'name' => 'lead_temperature',
            'label' => 'Lead Temperature',
            'field_type' => 'dropdown',
            'options' => ['Hot', 'Warm', 'Cold'],
            'default_value' => 'Cold',
        ]);

        // Create a contact
        $contact = Contact::create([
            'tenant_id' => $this->tenant->id,
            'first_name' => 'Jane',
            'last_name' => 'Doe',
            'email' => 'jane.doe@example.com',
        ]);

        // Set the custom field value dynamically
        $contact->lead_temperature = 'Warm';
        $contact->save();

        // Verify database entry in custom_field_values
        $this->assertDatabaseHas('custom_field_values', [
            'tenant_id' => $this->tenant->id,
            'field_definition_id' => $definition->id,
            'entity_type' => 'App\\Models\\Contact',
            'entity_id' => $contact->id,
            'value_text' => 'Warm',
        ]);

        // Fetch contact from DB and verify the attribute is loaded dynamically
        $fetchedContact = Contact::find($contact->id);
        $this->assertEquals('Warm', $fetchedContact->lead_temperature);

        // Verify serialization includes the custom field
        $array = $fetchedContact->toArray();
        $this->assertArrayHasKey('lead_temperature', $array);
        $this->assertEquals('Warm', $array['lead_temperature']);
    }
}
