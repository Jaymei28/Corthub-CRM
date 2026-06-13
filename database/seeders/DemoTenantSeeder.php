<?php

namespace Database\Seeders;

use App\Models\Company;
use App\Models\Contact;
use App\Models\CustomFieldDefinition;
use App\Models\Tag;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DemoTenantSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Get or Create Demo Tenant
        $tenant = Tenant::firstOrCreate([
            'slug' => 'demo',
        ], [
            'name' => 'Demo Corporation',
            'settings' => Tenant::DEFAULT_SETTINGS,
            'plan' => 'growth',
            'is_active' => true,
        ]);

        app()->instance('current.tenant', $tenant);
        setPermissionsTeamId($tenant->id);

        // 2. Create Demo Reps (Users)
        $reps = [];
        $repData = [
            ['first' => 'Alex', 'last' => 'Mercer', 'email' => 'alex@demo.com'],
            ['first' => 'Sarah', 'last' => 'Connor', 'email' => 'sarah@demo.com'],
        ];

        foreach ($repData as $rep) {
            $user = User::firstOrCreate([
                'email' => $rep['email'],
            ], [
                'tenant_id' => $tenant->id,
                'first_name' => $rep['first'],
                'last_name' => $rep['last'],
                'password' => Hash::make('Password123!'),
                'is_active' => true,
            ]);

            // Assign sales-rep role
            if (!$user->hasRole('sales-rep')) {
                $user->assignRole('sales-rep');
            }
            $reps[] = $user;
        }

        // 3. Seed Custom Field Definitions
        $cfLeadTemp = CustomFieldDefinition::firstOrCreate([
            'tenant_id' => $tenant->id,
            'entity_type' => 'contact',
            'name' => 'lead_temperature',
        ], [
            'label' => 'Lead Temperature',
            'field_type' => 'dropdown',
            'options' => ['Hot', 'Warm', 'Cold'],
            'default_value' => 'Cold',
            'is_required' => false,
            'is_visible' => true,
            'sort_order' => 0,
        ]);

        $cfScore = CustomFieldDefinition::firstOrCreate([
            'tenant_id' => $tenant->id,
            'entity_type' => 'contact',
            'name' => 'fit_score',
        ], [
            'label' => 'Fit Score',
            'field_type' => 'number',
            'default_value' => '50',
            'is_required' => false,
            'is_visible' => true,
            'sort_order' => 1,
        ]);

        $cfTier = CustomFieldDefinition::firstOrCreate([
            'tenant_id' => $tenant->id,
            'entity_type' => 'company',
            'name' => 'company_tier',
        ], [
            'label' => 'Company Tier',
            'field_type' => 'dropdown',
            'options' => ['Tier 1', 'Tier 2', 'Tier 3'],
            'default_value' => 'Tier 3',
            'is_required' => false,
            'is_visible' => true,
            'sort_order' => 0,
        ]);

        // 4. Create Tags
        $tags = [];
        $tagData = [
            ['name' => 'VIP', 'color' => '#EF4444'], // Red
            ['name' => 'Enterprise', 'color' => '#3B82F6'], // Blue
            ['name' => 'High Intent', 'color' => '#10B981'], // Green
            ['name' => 'Follow Up', 'color' => '#F59E0B'], // Amber
        ];

        foreach ($tagData as $tag) {
            $tags[] = Tag::firstOrCreate([
                'tenant_id' => $tenant->id,
                'name' => $tag['name'],
            ], [
                'color' => $tag['color'],
            ]);
        }

        // 5. Create Companies
        $companies = [];
        $companyData = [
            [
                'name' => 'Acme Corporation',
                'domain' => 'acme.com',
                'industry' => 'Manufacturing',
                'company_size' => '101-500',
                'annual_revenue' => '$50M-$100M',
                'website' => 'https://acme.com',
                'phone' => '+1-555-0100',
                'description' => 'Global leader in agricultural and explosive products.',
                'tier' => 'Tier 1',
            ],
            [
                'name' => 'Globex Corporation',
                'domain' => 'globex.com',
                'industry' => 'Technology',
                'company_size' => '1000+',
                'annual_revenue' => '$500M+',
                'website' => 'https://globex.com',
                'phone' => '+1-555-0200',
                'description' => 'Conglomerate specializing in high-tech solutions and energy.',
                'tier' => 'Tier 1',
            ],
            [
                'name' => 'Initech Corp',
                'domain' => 'initech.com',
                'industry' => 'Software',
                'company_size' => '11-50',
                'annual_revenue' => '$1M-$5M',
                'website' => 'https://initech.com',
                'phone' => '+1-555-0300',
                'description' => 'Specializes in banking software and Y2K readiness.',
                'tier' => 'Tier 3',
            ],
            [
                'name' => 'Weyland-Yutani',
                'domain' => 'weyland.com',
                'industry' => 'Aerospace',
                'company_size' => '1000+',
                'annual_revenue' => '$1B+',
                'website' => 'https://weyland-yutani.com',
                'phone' => '+1-555-0900',
                'description' => 'Building better worlds through space colonization and technology.',
                'tier' => 'Tier 2',
            ]
        ];

        foreach ($companyData as $c) {
            $company = Company::firstOrCreate([
                'tenant_id' => $tenant->id,
                'name' => $c['name'],
            ], [
                'owner_id' => $reps[array_rand($reps)]->id,
                'domain' => $c['domain'],
                'industry' => $c['industry'],
                'company_size' => $c['company_size'],
                'annual_revenue' => $c['annual_revenue'],
                'website' => $c['website'],
                'phone' => $c['phone'],
                'description' => $c['description'],
            ]);

            // Set EAV custom field
            $company->company_tier = $c['tier'];
            $company->save();

            // Sync random tags
            $company->tags()->sync([$tags[array_rand($tags)]->id]);

            // Seed activities
            $company->activities()->create([
                'tenant_id' => $tenant->id,
                'user_id' => $company->owner_id,
                'type' => 'created',
                'subject' => 'Company Profile Created',
                'body' => "Company record for {$company->name} initialized.",
            ]);

            $companies[] = $company;
        }

        // 6. Create Contacts
        $contactsData = [
            [
                'first' => 'Hank',
                'last' => 'Scorpio',
                'email' => 'hank@globex.com',
                'phone' => '+1-555-9999',
                'job_title' => 'CEO',
                'department' => 'Executive',
                'status' => 'qualified',
                'source' => 'referral',
                'score' => 95,
                'temp' => 'Hot',
                'fit' => 100,
                'company_idx' => 1, // Globex
                'company_role' => 'Executive sponsor',
            ],
            [
                'first' => 'Peter',
                'last' => 'Gibbons',
                'email' => 'peter@initech.com',
                'phone' => '+1-555-8888',
                'job_title' => 'Programmer',
                'department' => 'Engineering',
                'status' => 'contacted',
                'source' => 'web',
                'score' => 45,
                'temp' => 'Warm',
                'fit' => 50,
                'company_idx' => 2, // Initech
                'company_role' => 'End user / Champion',
            ],
            [
                'first' => 'Ellen',
                'last' => 'Ripley',
                'email' => 'ripley@weyland.com',
                'phone' => '+1-555-7777',
                'job_title' => 'Warrant Officer',
                'department' => 'Operations',
                'status' => 'new',
                'source' => 'outbound',
                'score' => 80,
                'temp' => 'Hot',
                'fit' => 90,
                'company_idx' => 3, // Weyland
                'company_role' => 'Advisor',
            ],
            [
                'first' => 'Wile',
                'last' => 'Coyote',
                'email' => 'coyote@acme.com',
                'phone' => '+1-555-6666',
                'job_title' => 'Product Tester',
                'department' => 'R&D',
                'status' => 'qualified',
                'source' => 'cold_call',
                'score' => 70,
                'temp' => 'Warm',
                'fit' => 80,
                'company_idx' => 0, // Acme
                'company_role' => 'Purchasing Manager',
            ]
        ];

        foreach ($contactsData as $con) {
            $contact = Contact::firstOrCreate([
                'tenant_id' => $tenant->id,
                'email' => $con['email'],
            ], [
                'owner_id' => $reps[array_rand($reps)]->id,
                'first_name' => $con['first'],
                'last_name' => $con['last'],
                'phone' => $con['phone'],
                'job_title' => $con['job_title'],
                'department' => $con['department'],
                'lead_status' => $con['status'],
                'lead_source' => $con['source'],
                'lead_score' => $con['score'],
                'social_profiles' => [
                    'linkedin' => "https://linkedin.com/in/" . Str::slug("{$con['first']} {$con['last']}"),
                ],
                'addresses' => [
                    [
                        'type' => 'work',
                        'line1' => '123 Business Rd',
                        'city' => 'Metropolis',
                        'state' => 'NY',
                        'zip' => '10001',
                        'country' => 'USA',
                        'is_primary' => true,
                    ]
                ],
            ]);

            // Set EAV custom fields
            $contact->lead_temperature = $con['temp'];
            $contact->fit_score = $con['fit'];
            $contact->save();

            // Sync random tag
            $contact->tags()->sync([$tags[array_rand($tags)]->id]);

            // Associate with company
            $company = $companies[$con['company_idx']];
            $contact->companies()->syncWithoutDetaching([
                $company->id => [
                    'role' => $con['company_role'],
                    'is_primary' => true,
                ]
            ]);

            // Seed activities
            $contact->activities()->create([
                'tenant_id' => $tenant->id,
                'user_id' => $contact->owner_id,
                'type' => 'created',
                'subject' => 'Contact Created',
                'body' => "Contact profile initialized via demo seeder.",
            ]);

            $contact->activities()->create([
                'tenant_id' => $tenant->id,
                'user_id' => $contact->owner_id,
                'type' => 'call',
                'subject' => 'Introduction Call',
                'body' => "Completed introductory call. Client expressed strong interest in our products.",
            ]);

            // Seed note
            $contact->notes()->create([
                'tenant_id' => $tenant->id,
                'user_id' => $contact->owner_id,
                'body' => "Make sure to follow up with details on pricing plans by next Tuesday.",
                'is_pinned' => true,
            ]);
        }
    }
}
