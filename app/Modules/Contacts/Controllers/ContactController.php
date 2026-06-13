<?php

namespace App\Modules\Contacts\Controllers;

use App\Models\Company;
use App\Models\Contact;
use App\Models\ContactEmail;
use App\Models\ContactPhone;
use App\Models\CustomFieldDefinition;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ContactController extends Controller
{
    use AuthorizesRequests;

    public function __construct()
    {
        // Add middleware or policy checks here if desired
    }

    /**
     * Display a listing of contacts.
     */
    public function index(Request $request): Response
    {
        $tenant = app('current.tenant');
        $query = Contact::where('tenant_id', $tenant->id)
            ->with(['owner', 'tags', 'companies']);

        // Search filter via Typesense
        if ($search = $request->input('search')) {
            $matchingIds = app(\App\Services\TypesenseService::class)->searchContacts($search, $tenant->id);
            if (!empty($matchingIds)) {
                $query->whereIn('id', $matchingIds);
            } else {
                $query->where(function ($q) use ($search) {
                    $q->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhere('job_title', 'like', "%{$search}%");
                });
            }
        }

        // Lead Status filter
        if ($leadStatus = $request->input('lead_status')) {
            $query->where('lead_status', $leadStatus);
        }

        // Owner filter
        if ($ownerId = $request->input('owner_id')) {
            $query->where('owner_id', $ownerId);
        }

        // Company filter
        if ($companyId = $request->input('company_id')) {
            $query->whereHas('companies', function ($q) use ($companyId) {
                $q->where('companies.id', $companyId);
            });
        }

        // Sorting
        $sortField = $request->input('sort_field', 'last_name');
        $sortOrder = $request->input('sort_order', 'asc');
        if (in_array($sortField, ['first_name', 'last_name', 'email', 'lead_status', 'created_at'])) {
            $query->orderBy($sortField, $sortOrder);
        } else {
            $query->orderBy('last_name', 'asc');
        }

        $contacts = $query->paginate(20)->withQueryString();

        // Get filter options
        $owners = User::where('tenant_id', $tenant->id)->select('id', 'first_name', 'last_name')->get();
        $companies = Company::where('tenant_id', $tenant->id)->select('id', 'name')->get();

        return Inertia::render('Contacts/Index', [
            'contacts' => $contacts,
            'filters' => $request->only(['search', 'lead_status', 'owner_id', 'company_id', 'sort_field', 'sort_order']),
            'owners' => $owners,
            'companies' => $companies,
        ]);
    }

    /**
     * Show the form for creating a new contact.
     */
    public function create(): Response
    {
        $tenant = app('current.tenant');
        $owners = User::where('tenant_id', $tenant->id)->select('id', 'first_name', 'last_name')->get();
        $companies = Company::where('tenant_id', $tenant->id)->select('id', 'name')->get();
        
        // Fetch contact custom field definitions
        $customFields = CustomFieldDefinition::where('tenant_id', $tenant->id)
            ->where('entity_type', 'contact')
            ->where('is_visible', true)
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('Contacts/Create', [
            'owners' => $owners,
            'companies' => $companies,
            'customFields' => $customFields,
        ]);
    }

    /**
     * Store a newly created contact.
     */
    public function store(Request $request): RedirectResponse
    {
        $tenant = app('current.tenant');

        $validated = $request->validate([
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'email' => ['nullable', 'string', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'job_title' => ['nullable', 'string', 'max:150'],
            'department' => ['nullable', 'string', 'max:100'],
            'lead_status' => ['required', 'string', 'max:30'],
            'lead_source' => ['nullable', 'string', 'max:50'],
            'lead_score' => ['nullable', 'integer'],
            'owner_id' => ['nullable', 'uuid', 'exists:users,id'],
            'social_profiles' => ['nullable', 'array'],
            'addresses' => ['nullable', 'array'],
            // Dynamic emails & phones
            'additional_emails' => ['nullable', 'array'],
            'additional_emails.*.email' => ['required', 'string', 'email', 'max:255'],
            'additional_emails.*.type' => ['required', 'string', 'max:20'],
            'additional_phones' => ['nullable', 'array'],
            'additional_phones.*.phone' => ['required', 'string', 'max:50'],
            'additional_phones.*.type' => ['required', 'string', 'max:20'],
            // Company association
            'company_id' => ['nullable', 'uuid', 'exists:companies,id'],
            'company_role' => ['nullable', 'string', 'max:100'],
        ]);

        $validated['tenant_id'] = $tenant->id;

        DB::transaction(function () use ($validated, $request, $tenant) {
            $contact = Contact::create($validated);

            // Handle custom fields
            $customFields = CustomFieldDefinition::where('tenant_id', $tenant->id)
                ->where('entity_type', 'contact')
                ->pluck('name');

            foreach ($customFields as $field) {
                if ($request->has($field)) {
                    $contact->$field = $request->input($field);
                }
            }

            // Save contact to fire traits & save custom fields
            $contact->save();

            // Store additional emails
            if ($request->has('additional_emails')) {
                foreach ($request->input('additional_emails') as $emailRow) {
                    $contact->additionalEmails()->create($emailRow);
                }
            }

            // Store additional phones
            if ($request->has('additional_phones')) {
                foreach ($request->input('additional_phones') as $phoneRow) {
                    $contact->additionalPhones()->create($phoneRow);
                }
            }

            // Handle company association
            if ($companyId = $request->input('company_id')) {
                $contact->companies()->attach($companyId, [
                    'role' => $request->input('company_role'),
                    'is_primary' => true,
                ]);
            }

            // Handle tags if provided
            if ($request->has('tags')) {
                $tags = collect($request->input('tags'))->map(function ($tagName) use ($tenant) {
                    return Tag::firstOrCreate([
                        'tenant_id' => $tenant->id,
                        'name' => $tagName,
                    ]);
                });
                $contact->tags()->sync($tags->pluck('id'));
            }
        });

        return redirect()->route('contacts.index')->with('success', 'Contact created successfully.');
    }

    /**
     * Display the specified contact.
     */
    public function show(Contact $contact): Response
    {
        $tenant = app('current.tenant');
        if ($contact->tenant_id !== $tenant->id) {
            abort(403);
        }

        $contact->load([
            'owner',
            'tags',
            'companies',
            'additionalEmails',
            'additionalPhones',
        ]);

        // Load activities and notes
        $activities = $contact->activities()->with('user')->orderBy('created_at', 'desc')->get();
        $notes = $contact->notes()->with('user')->orderBy('is_pinned', 'desc')->orderBy('created_at', 'desc')->get();

        // Load custom field definitions to help build the form/view on frontend
        $customFields = CustomFieldDefinition::where('tenant_id', $tenant->id)
            ->where('entity_type', 'contact')
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('Contacts/Show', [
            'contact' => $contact,
            'activities' => $activities,
            'notes' => $notes,
            'customFields' => $customFields,
        ]);
    }

    /**
     * Show the form for editing the specified contact.
     */
    public function edit(Contact $contact): Response
    {
        $tenant = app('current.tenant');
        if ($contact->tenant_id !== $tenant->id) {
            abort(403);
        }

        $contact->load(['tags', 'additionalEmails', 'additionalPhones', 'companies']);
        
        $owners = User::where('tenant_id', $tenant->id)->select('id', 'first_name', 'last_name')->get();
        $companies = Company::where('tenant_id', $tenant->id)->select('id', 'name')->get();
        
        $customFields = CustomFieldDefinition::where('tenant_id', $tenant->id)
            ->where('entity_type', 'contact')
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('Contacts/Edit', [
            'contact' => $contact,
            'owners' => $owners,
            'companies' => $companies,
            'customFields' => $customFields,
        ]);
    }

    /**
     * Update the specified contact in storage.
     */
    public function update(Request $request, Contact $contact): RedirectResponse
    {
        $tenant = app('current.tenant');
        if ($contact->tenant_id !== $tenant->id) {
            abort(403);
        }

        $validated = $request->validate([
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'email' => ['nullable', 'string', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'job_title' => ['nullable', 'string', 'max:150'],
            'department' => ['nullable', 'string', 'max:100'],
            'lead_status' => ['required', 'string', 'max:30'],
            'lead_source' => ['nullable', 'string', 'max:50'],
            'lead_score' => ['nullable', 'integer'],
            'owner_id' => ['nullable', 'uuid', 'exists:users,id'],
            'social_profiles' => ['nullable', 'array'],
            'addresses' => ['nullable', 'array'],
            // Dynamic emails & phones
            'additional_emails' => ['nullable', 'array'],
            'additional_emails.*.email' => ['required', 'string', 'email', 'max:255'],
            'additional_emails.*.type' => ['required', 'string', 'max:20'],
            'additional_phones' => ['nullable', 'array'],
            'additional_phones.*.phone' => ['required', 'string', 'max:50'],
            'additional_phones.*.type' => ['required', 'string', 'max:20'],
            // Company association
            'company_id' => ['nullable', 'uuid', 'exists:companies,id'],
            'company_role' => ['nullable', 'string', 'max:100'],
        ]);

        DB::transaction(function () use ($validated, $request, $contact, $tenant) {
            $contact->update($validated);

            // Handle custom fields
            $customFields = CustomFieldDefinition::where('tenant_id', $tenant->id)
                ->where('entity_type', 'contact')
                ->pluck('name');

            foreach ($customFields as $field) {
                if ($request->has($field)) {
                    $contact->$field = $request->input($field);
                }
            }

            $contact->save();

            // Refresh additional emails
            $contact->additionalEmails()->delete();
            if ($request->has('additional_emails')) {
                foreach ($request->input('additional_emails') as $emailRow) {
                    $contact->additionalEmails()->create($emailRow);
                }
            }

            // Refresh additional phones
            $contact->additionalPhones()->delete();
            if ($request->has('additional_phones')) {
                foreach ($request->input('additional_phones') as $phoneRow) {
                    $contact->additionalPhones()->create($phoneRow);
                }
            }

            // Refresh company association
            $contact->companies()->detach();
            if ($companyId = $request->input('company_id')) {
                $contact->companies()->attach($companyId, [
                    'role' => $request->input('company_role'),
                    'is_primary' => true,
                ]);
            }

            // Handle tags
            if ($request->has('tags')) {
                $tags = collect($request->input('tags'))->map(function ($tagName) use ($tenant) {
                    return Tag::firstOrCreate([
                        'tenant_id' => $tenant->id,
                        'name' => $tagName,
                    ]);
                });
                $contact->tags()->sync($tags->pluck('id'));
            }
        });

        return redirect()->route('contacts.show', $contact->id)->with('success', 'Contact updated successfully.');
    }

    /**
     * Remove the specified contact from storage.
     */
    public function destroy(Contact $contact): RedirectResponse
    {
        $tenant = app('current.tenant');
        if ($contact->tenant_id !== $tenant->id) {
            abort(403);
        }

        $contact->delete();

        return redirect()->route('contacts.index')->with('success', 'Contact deleted successfully.');
    }

    /**
     * Export contacts to CSV.
     */
    public function export()
    {
        $tenant = app('current.tenant');
        $contacts = Contact::where('tenant_id', $tenant->id)->get();

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="contacts_export_' . now()->format('YmdHis') . '.csv"',
        ];

        $callback = function () use ($contacts) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['First Name', 'Last Name', 'Email', 'Phone', 'Job Title', 'Department', 'Status', 'Score', 'Source']);

            foreach ($contacts as $contact) {
                fputcsv($file, [
                    $contact->first_name,
                    $contact->last_name,
                    $contact->email,
                    $contact->phone,
                    $contact->job_title,
                    $contact->department,
                    $contact->lead_status,
                    $contact->lead_score,
                    $contact->lead_source,
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    /**
     * Handle CSV file upload for import.
     */
    public function importUpload(Request $request): RedirectResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt'],
        ]);

        $path = $request->file('file')->store('temp');

        // Read headers
        $realPath = storage_path('app/private/' . $path);
        if (!file_exists($realPath)) {
            $realPath = storage_path('app/' . $path);
        }

        $file = fopen($realPath, 'r');
        $headers = fgetcsv($file);
        fclose($file);

        return redirect()->route('contacts.import-map', [
            'file_path' => $path,
            'headers' => $headers,
        ]);
    }

    /**
     * Show the column mapping page.
     */
    public function importMapPage(Request $request): Response
    {
        $filePath = $request->input('file_path');
        $headers = $request->input('headers');

        $dbFields = [
            'first_name' => 'First Name *',
            'last_name' => 'Last Name *',
            'email' => 'Email',
            'phone' => 'Phone',
            'job_title' => 'Job Title',
            'department' => 'Department',
            'lead_status' => 'Lead Status',
            'lead_source' => 'Lead Source',
            'lead_score' => 'Lead Score',
        ];

        return Inertia::render('Contacts/ImportMap', [
            'filePath' => $filePath,
            'headers' => $headers,
            'dbFields' => $dbFields,
        ]);
    }

    /**
     * Execute CSV import.
     */
    public function import(Request $request): RedirectResponse
    {
        $tenant = app('current.tenant');
        $validated = $request->validate([
            'file_path' => ['required', 'string'],
            'mappings' => ['required', 'array'],
        ]);

        $realPath = storage_path('app/private/' . $validated['file_path']);
        if (!file_exists($realPath)) {
            $realPath = storage_path('app/' . $validated['file_path']);
        }

        if (!file_exists($realPath)) {
            return redirect()->route('contacts.index')->with('error', 'CSV file expired or not found.');
        }

        $file = fopen($realPath, 'r');
        $headers = fgetcsv($file);

        // Map column index to db attribute
        $mappings = $validated['mappings'];
        $indexToField = [];
        foreach ($mappings as $field => $index) {
            if ($index !== null && $index !== '') {
                $indexToField[(int)$index] = $field;
            }
        }

        $importedCount = 0;
        DB::transaction(function () use ($file, $indexToField, $tenant, &$importedCount) {
            while (($row = fgetcsv($file)) !== false) {
                $data = [
                    'tenant_id' => $tenant->id,
                    'lead_status' => 'new',
                ];

                foreach ($row as $index => $value) {
                    if (isset($indexToField[$index])) {
                        $data[$indexToField[$index]] = $value;
                    }
                }

                if (!empty($data['first_name']) && !empty($data['last_name'])) {
                    Contact::create($data);
                    $importedCount++;
                }
            }
        });

        fclose($file);
        @unlink($realPath);

        return redirect()->route('contacts.index')->with('success', "Successfully imported {$importedCount} contacts.");
    }
}
