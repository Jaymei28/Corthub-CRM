<?php

namespace Tests\Feature;

use App\Models\Company;
use App\Models\Contact;
use App\Models\CustomFieldDefinition;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ContactControllerTest extends TestCase
{
    use RefreshDatabase;

    protected Tenant $tenant;
    protected User $user;
    protected Company $company;

    protected function setUp(): void
    {
        parent::setUp();

        $this->artisan('db:seed', ['--class' => 'RolesAndPermissionsSeeder']);

        $this->tenant = Tenant::create([
            'name' => 'Acme Corp',
            'slug' => 'acme',
            'settings' => Tenant::DEFAULT_SETTINGS,
            'plan' => 'trial',
        ]);

        $this->user = User::create([
            'tenant_id' => $this->tenant->id,
            'first_name' => 'John',
            'last_name' => 'Doe',
            'email' => 'john@acme.com',
            'password' => Hash::make('Password123!'),
        ]);

        setPermissionsTeamId($this->tenant->id);

        $this->user->assignRole('admin');

        $this->company = Company::create([
            'tenant_id' => $this->tenant->id,
            'name' => 'Globex Corp',
        ]);
    }

    public function test_can_list_contacts(): void
    {
        Contact::create([
            'tenant_id' => $this->tenant->id,
            'first_name' => 'Jane',
            'last_name' => 'Doe',
            'lead_status' => 'new',
        ]);

        $response = $this->actingAs($this->user)
            ->get('http://acme.corthub.localhost/contacts');

        $response->assertStatus(200);
    }

    public function test_can_create_contact_with_relations_and_custom_fields(): void
    {
        // Define custom field
        CustomFieldDefinition::create([
            'tenant_id' => $this->tenant->id,
            'entity_type' => 'contact',
            'name' => 'lead_temperature',
            'label' => 'Lead Temp',
            'field_type' => 'dropdown',
            'options' => ['Hot', 'Cold'],
            'default_value' => 'Cold',
        ]);

        $response = $this->actingAs($this->user)
            ->post('http://acme.corthub.localhost/contacts', [
                'first_name' => 'Jane',
                'last_name' => 'Smith',
                'email' => 'jane@smith.com',
                'lead_status' => 'qualified',
                'lead_temperature' => 'Hot',
                'company_id' => $this->company->id,
                'company_role' => 'Decision Maker',
                'tags' => ['VIP'],
                'additional_emails' => [
                    ['email' => 'jane.alt@smith.com', 'type' => 'personal'],
                ],
                'additional_phones' => [
                    ['phone' => '555-1234', 'type' => 'work'],
                ],
            ]);

        $response->assertRedirect('http://acme.corthub.localhost/contacts');

        $this->assertDatabaseHas('contacts', [
            'tenant_id' => $this->tenant->id,
            'first_name' => 'Jane',
            'last_name' => 'Smith',
            'email' => 'jane@smith.com',
            'lead_status' => 'qualified',
        ]);

        $contact = Contact::where('email', 'jane@smith.com')->first();
        $this->assertNotNull($contact);
        $this->assertEquals('Hot', $contact->lead_temperature);

        // Verify relationships
        $this->assertDatabaseHas('contact_company', [
            'contact_id' => $contact->id,
            'company_id' => $this->company->id,
            'role' => 'Decision Maker',
            'is_primary' => true,
        ]);

        $this->assertDatabaseHas('contact_emails', [
            'contact_id' => $contact->id,
            'email' => 'jane.alt@smith.com',
            'type' => 'personal',
        ]);

        $this->assertDatabaseHas('contact_phones', [
            'contact_id' => $contact->id,
            'phone' => '555-1234',
            'type' => 'work',
        ]);
    }

    public function test_can_show_contact(): void
    {
        $contact = Contact::create([
            'tenant_id' => $this->tenant->id,
            'first_name' => 'Jane',
            'last_name' => 'Doe',
            'lead_status' => 'new',
        ]);

        $response = $this->actingAs($this->user)
            ->get("http://acme.corthub.localhost/contacts/{$contact->id}");

        $response->assertStatus(200);
    }

    public function test_can_update_contact(): void
    {
        $contact = Contact::create([
            'tenant_id' => $this->tenant->id,
            'first_name' => 'JaneOld',
            'last_name' => 'Doe',
            'lead_status' => 'new',
        ]);

        $response = $this->actingAs($this->user)
            ->patch("http://acme.corthub.localhost/contacts/{$contact->id}", [
                'first_name' => 'JaneNew',
                'last_name' => 'Doe',
                'lead_status' => 'contacted',
            ]);

        $response->assertRedirect("http://acme.corthub.localhost/contacts/{$contact->id}");

        $this->assertDatabaseHas('contacts', [
            'id' => $contact->id,
            'first_name' => 'JaneNew',
            'lead_status' => 'contacted',
        ]);
    }

    public function test_can_delete_contact(): void
    {
        $contact = Contact::create([
            'tenant_id' => $this->tenant->id,
            'first_name' => 'Jane',
            'last_name' => 'Doe',
            'lead_status' => 'new',
        ]);

        $response = $this->actingAs($this->user)
            ->delete("http://acme.corthub.localhost/contacts/{$contact->id}");

        $response->assertRedirect('http://acme.corthub.localhost/contacts');
        $this->assertSoftDeleted('contacts', ['id' => $contact->id]);
    }
}
