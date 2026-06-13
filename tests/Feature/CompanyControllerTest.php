<?php

namespace Tests\Feature;

use App\Models\Company;
use App\Models\CustomFieldDefinition;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class CompanyControllerTest extends TestCase
{
    use RefreshDatabase;

    protected Tenant $tenant;
    protected User $user;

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
    }

    public function test_can_list_companies(): void
    {
        Company::create([
            'tenant_id' => $this->tenant->id,
            'name' => 'Acme Company',
        ]);

        $response = $this->actingAs($this->user)
            ->get('http://acme.corthub.localhost/companies');

        $response->assertStatus(200);
    }

    public function test_can_create_company_with_custom_fields(): void
    {
        // Define a custom field
        CustomFieldDefinition::create([
            'tenant_id' => $this->tenant->id,
            'entity_type' => 'company',
            'name' => 'company_tier',
            'label' => 'Company Tier',
            'field_type' => 'dropdown',
            'options' => ['Tier 1', 'Tier 2'],
            'default_value' => 'Tier 2',
        ]);

        $response = $this->actingAs($this->user)
            ->post('http://acme.corthub.localhost/companies', [
                'name' => 'Globex Corp',
                'industry' => 'Technology',
                'company_tier' => 'Tier 1',
                'tags' => ['Hot Lead'],
            ]);

        $response->assertRedirect('http://acme.corthub.localhost/companies');

        $this->assertDatabaseHas('companies', [
            'tenant_id' => $this->tenant->id,
            'name' => 'Globex Corp',
            'industry' => 'Technology',
        ]);

        $company = Company::where('name', 'Globex Corp')->first();
        $this->assertNotNull($company);
        $this->assertEquals('Tier 1', $company->company_tier);
    }

    public function test_can_show_company(): void
    {
        $company = Company::create([
            'tenant_id' => $this->tenant->id,
            'name' => 'Initech',
        ]);

        $response = $this->actingAs($this->user)
            ->get("http://acme.corthub.localhost/companies/{$company->id}");

        $response->assertStatus(200);
    }

    public function test_can_update_company(): void
    {
        $company = Company::create([
            'tenant_id' => $this->tenant->id,
            'name' => 'InitechOld',
        ]);

        $response = $this->actingAs($this->user)
            ->patch("http://acme.corthub.localhost/companies/{$company->id}", [
                'name' => 'InitechNew',
                'industry' => 'Software',
            ]);

        $response->assertRedirect("http://acme.corthub.localhost/companies/{$company->id}");

        $this->assertDatabaseHas('companies', [
            'id' => $company->id,
            'name' => 'InitechNew',
            'industry' => 'Software',
        ]);
    }

    public function test_can_delete_company(): void
    {
        $company = Company::create([
            'tenant_id' => $this->tenant->id,
            'name' => 'Weyland Corp',
        ]);

        $response = $this->actingAs($this->user)
            ->delete("http://acme.corthub.localhost/companies/{$company->id}");

        $response->assertRedirect('http://acme.corthub.localhost/companies');
        $this->assertSoftDeleted('companies', ['id' => $company->id]);
    }
}
