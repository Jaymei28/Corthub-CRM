<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolesAndPermissionsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * Creates all default permissions and roles.
     * Permissions are NOT tenant-scoped (they're global definitions).
     * Roles ARE tenant-scoped when assigned to users (via team_id = tenant_id).
     */
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        // =============================================
        // CREATE PERMISSIONS (organized by module)
        // =============================================

        $permissions = [
            // Module 1: Contacts & Companies
            'contacts.view',
            'contacts.create',
            'contacts.edit',
            'contacts.delete',
            'contacts.export',
            'contacts.import',
            'contacts.view_all',       // View all contacts (not just own)
            'contacts.merge',

            'companies.view',
            'companies.create',
            'companies.edit',
            'companies.delete',
            'companies.view_all',

            // Module 2: Pipeline & Deals
            'deals.view',
            'deals.create',
            'deals.edit',
            'deals.delete',
            'deals.export',
            'deals.view_all',

            'pipeline.configure',       // Manage stages, settings
            'pipeline.view_forecast',   // View revenue forecasts

            'quotes.view',
            'quotes.create',
            'quotes.edit',
            'quotes.send',
            'quotes.approve',          // Approve discounts

            'products.view',
            'products.manage',         // CRUD products catalog

            // Module 3: Communications
            'communications.view',
            'communications.send',
            'communications.templates',    // Manage email templates
            'communications.sequences',    // Manage sequences
            'communications.view_all',     // View team communications

            // Module 4: Tasks & Calendar
            'tasks.view',
            'tasks.create',
            'tasks.edit',
            'tasks.delete',
            'tasks.assign',            // Assign tasks to others
            'tasks.view_all',          // View team tasks

            'calendar.view',
            'calendar.manage',
            'calendar.view_all',       // View team calendars

            // Module 5: Reports
            'reports.view',
            'reports.create',          // Create custom reports
            'reports.export',
            'reports.view_all',        // View all team reports

            'dashboards.view',
            'dashboards.create',
            'dashboards.share',

            // Module 6: Automation
            'automation.view',
            'automation.create',
            'automation.edit',
            'automation.delete',

            'forms.view',
            'forms.create',
            'forms.edit',
            'forms.delete',

            // Module 7: Integrations & API
            'integrations.view',
            'integrations.manage',
            'api_keys.view',
            'api_keys.manage',
            'webhooks.view',
            'webhooks.manage',

            // Module 8: Settings & Admin
            'settings.view',
            'settings.manage',

            'users.view',
            'users.invite',
            'users.manage',
            'users.deactivate',

            'roles.view',
            'roles.manage',

            'billing.view',
            'billing.manage',

            'audit.view',
            'audit.export',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission, 'guard_name' => 'web']);
        }

        // =============================================
        // CREATE ROLES WITH PERMISSIONS
        // =============================================

        // Super Admin — platform-level admin (bypasses all checks)
        $superAdmin = Role::firstOrCreate(['name' => 'super-admin', 'guard_name' => 'web']);
        // Super admin gets all permissions via Gate::before() in AuthServiceProvider

        // Admin — full access within their tenant
        $admin = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);
        $admin->givePermissionTo(Permission::all());

        // Manager — view team data, manage reports, limited settings
        $manager = Role::firstOrCreate(['name' => 'manager', 'guard_name' => 'web']);
        $manager->givePermissionTo([
            // Contacts & Companies
            'contacts.view', 'contacts.create', 'contacts.edit', 'contacts.delete',
            'contacts.export', 'contacts.import', 'contacts.view_all', 'contacts.merge',
            'companies.view', 'companies.create', 'companies.edit', 'companies.delete',
            'companies.view_all',

            // Pipeline & Deals
            'deals.view', 'deals.create', 'deals.edit', 'deals.delete',
            'deals.export', 'deals.view_all',
            'pipeline.view_forecast',
            'quotes.view', 'quotes.create', 'quotes.edit', 'quotes.send', 'quotes.approve',
            'products.view', 'products.manage',

            // Communications
            'communications.view', 'communications.send', 'communications.templates',
            'communications.sequences', 'communications.view_all',

            // Tasks & Calendar
            'tasks.view', 'tasks.create', 'tasks.edit', 'tasks.delete',
            'tasks.assign', 'tasks.view_all',
            'calendar.view', 'calendar.manage', 'calendar.view_all',

            // Reports
            'reports.view', 'reports.create', 'reports.export', 'reports.view_all',
            'dashboards.view', 'dashboards.create', 'dashboards.share',

            // Automation
            'automation.view', 'automation.create', 'automation.edit',
            'forms.view', 'forms.create', 'forms.edit',

            // Limited Settings
            'settings.view',
            'users.view',
            'audit.view',
        ]);

        // Sales Rep — own records + assigned records
        $salesRep = Role::firstOrCreate(['name' => 'sales-rep', 'guard_name' => 'web']);
        $salesRep->givePermissionTo([
            // Contacts & Companies
            'contacts.view', 'contacts.create', 'contacts.edit',
            'contacts.export',
            'companies.view', 'companies.create', 'companies.edit',

            // Pipeline & Deals
            'deals.view', 'deals.create', 'deals.edit',
            'deals.export',
            'quotes.view', 'quotes.create', 'quotes.edit', 'quotes.send',
            'products.view',

            // Communications
            'communications.view', 'communications.send', 'communications.templates',

            // Tasks & Calendar
            'tasks.view', 'tasks.create', 'tasks.edit',
            'calendar.view', 'calendar.manage',

            // Reports (limited)
            'reports.view',
            'dashboards.view',

            // Automation (limited)
            'automation.view',
            'forms.view',
        ]);

        // Viewer — read-only access
        $viewer = Role::firstOrCreate(['name' => 'viewer', 'guard_name' => 'web']);
        $viewer->givePermissionTo([
            'contacts.view',
            'companies.view',
            'deals.view',
            'communications.view',
            'tasks.view',
            'calendar.view',
            'reports.view',
            'dashboards.view',
        ]);
    }
}
