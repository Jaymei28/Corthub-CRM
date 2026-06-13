<?php

namespace Tests\Feature;

use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class LoginTest extends TestCase
{
    use RefreshDatabase;

    protected Tenant $tenantA;
    protected Tenant $tenantB;
    protected User $userA;
    protected User $userB;

    protected function setUp(): void
    {
        parent::setUp();

        $this->artisan('db:seed', ['--class' => 'RolesAndPermissionsSeeder']);

        // Create Tenant A and its User
        $this->tenantA = Tenant::create([
            'name' => 'Tenant A',
            'slug' => 'tenant-a',
            'settings' => Tenant::DEFAULT_SETTINGS,
            'plan' => 'trial',
        ]);

        $this->userA = User::create([
            'tenant_id' => $this->tenantA->id,
            'first_name' => 'User',
            'last_name' => 'A',
            'email' => 'user@tenant-a.com',
            'password' => Hash::make('Password123!'),
        ]);

        // Create Tenant B and its User (with same email but different password/tenant to test isolation)
        $this->tenantB = Tenant::create([
            'name' => 'Tenant B',
            'slug' => 'tenant-b',
            'settings' => Tenant::DEFAULT_SETTINGS,
            'plan' => 'trial',
        ]);

        $this->userB = User::create([
            'tenant_id' => $this->tenantB->id,
            'first_name' => 'User',
            'last_name' => 'B',
            'email' => 'user@tenant-b.com',
            'password' => Hash::make('Password123!'),
        ]);
    }

    public function test_login_screen_can_be_rendered_on_subdomain(): void
    {
        $response = $this->get('http://tenant-a.corthub.localhost/login');

        $response->assertStatus(200);
    }

    public function test_users_can_authenticate_on_their_own_subdomain(): void
    {
        $response = $this->post('http://tenant-a.corthub.localhost/login', [
            'email' => 'user@tenant-a.com',
            'password' => 'Password123!',
        ]);

        $response->assertRedirect('http://tenant-a.corthub.localhost/dashboard');
        $this->assertAuthenticatedAs($this->userA);
    }

    public function test_users_cannot_authenticate_on_different_subdomain(): void
    {
        $response = $this->post('http://tenant-b.corthub.localhost/login', [
            'email' => 'user@tenant-a.com', // Tenant A user trying to log in on Tenant B subdomain
            'password' => 'Password123!',
        ]);

        $response->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_users_cannot_authenticate_with_invalid_password(): void
    {
        $response = $this->post('http://tenant-a.corthub.localhost/login', [
            'email' => 'user@tenant-a.com',
            'password' => 'WrongPassword',
        ]);

        $response->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_users_can_logout(): void
    {
        $this->actingAs($this->userA);

        $response = $this->post('http://tenant-a.corthub.localhost/logout');

        $response->assertRedirect('/');
        $this->assertGuest();
    }
}
