<?php

namespace App\Modules\Contacts\Controllers;

use App\Models\Company;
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

class CompanyController extends Controller
{
    use AuthorizesRequests;

    public function __construct()
    {
        // Add middleware or policy checks here if desired
    }

    /**
     * Display a listing of companies.
     */
    public function index(Request $request): Response
    {
        $tenant = app('current.tenant');
        $query = Company::where('tenant_id', $tenant->id)
            ->with(['owner', 'tags']);

        // Search filter via Typesense
        if ($search = $request->input('search')) {
            $matchingIds = app(\App\Services\TypesenseService::class)->searchCompanies($search, $tenant->id);
            if (!empty($matchingIds)) {
                $query->whereIn('id', $matchingIds);
            } else {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('domain', 'like', "%{$search}%")
                        ->orWhere('industry', 'like', "%{$search}%");
                });
            }
        }

        // Industry filter
        if ($industry = $request->input('industry')) {
            $query->where('industry', $industry);
        }

        // Owner filter
        if ($ownerId = $request->input('owner_id')) {
            $query->where('owner_id', $ownerId);
        }

        // Sorting
        $sortField = $request->input('sort_field', 'name');
        $sortOrder = $request->input('sort_order', 'asc');
        if (in_array($sortField, ['name', 'created_at', 'industry'])) {
            $query->orderBy($sortField, $sortOrder);
        } else {
            $query->orderBy('name', 'asc');
        }

        $companies = $query->paginate(20)->withQueryString();

        // Get filter options
        $owners = User::where('tenant_id', $tenant->id)->select('id', 'first_name', 'last_name')->get();
        $industries = Company::where('tenant_id', $tenant->id)
            ->whereNotNull('industry')
            ->distinct()
            ->pluck('industry');

        return Inertia::render('Companies/Index', [
            'companies' => $companies,
            'filters' => $request->only(['search', 'industry', 'owner_id', 'sort_field', 'sort_order']),
            'owners' => $owners,
            'industries' => $industries,
        ]);
    }

    /**
     * Show the form for creating a new company.
     */
    public function create(): Response
    {
        $tenant = app('current.tenant');
        $owners = User::where('tenant_id', $tenant->id)->select('id', 'first_name', 'last_name')->get();
        $companies = Company::where('tenant_id', $tenant->id)->select('id', 'name')->get();
        
        // Fetch company custom field definitions
        $customFields = CustomFieldDefinition::where('tenant_id', $tenant->id)
            ->where('entity_type', 'company')
            ->where('is_visible', true)
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('Companies/Create', [
            'owners' => $owners,
            'companies' => $companies,
            'customFields' => $customFields,
        ]);
    }

    /**
     * Store a newly created company.
     */
    public function store(Request $request): RedirectResponse
    {
        $tenant = app('current.tenant');

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'legal_name' => ['nullable', 'string', 'max:255'],
            'domain' => ['nullable', 'string', 'max:255'],
            'industry' => ['nullable', 'string', 'max:100'],
            'company_size' => ['nullable', 'string', 'max:30'],
            'annual_revenue' => ['nullable', 'string', 'max:30'],
            'founded_year' => ['nullable', 'integer', 'min:1800', 'max:' . date('Y')],
            'company_type' => ['nullable', 'string', 'max:30'],
            'phone' => ['nullable', 'string', 'max:50'],
            'website' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'owner_id' => ['nullable', 'uuid', 'exists:users,id'],
            'parent_company_id' => ['nullable', 'uuid', 'exists:companies,id'],
            'address' => ['nullable', 'array'],
        ]);

        $validated['tenant_id'] = $tenant->id;

        DB::transaction(function () use ($validated, $request, $tenant) {
            $company = Company::create($validated);

            // Handle custom fields
            $customFields = CustomFieldDefinition::where('tenant_id', $tenant->id)
                ->where('entity_type', 'company')
                ->pluck('name');

            foreach ($customFields as $field) {
                if ($request->has($field)) {
                    $company->$field = $request->input($field);
                }
            }

            // Save dirty custom fields (handled by trait, but we call save to be safe)
            $company->save();

            // Handle tags if provided
            if ($request->has('tags')) {
                $tags = collect($request->input('tags'))->map(function ($tagName) use ($tenant) {
                    return Tag::firstOrCreate([
                        'tenant_id' => $tenant->id,
                        'name' => $tagName,
                    ]);
                });
                $company->tags()->sync($tags->pluck('id'));
            }
        });

        return redirect()->route('companies.index')->with('success', 'Company created successfully.');
    }

    /**
     * Display the specified company.
     */
    public function show(Company $company): Response
    {
        $tenant = app('current.tenant');
        if ($company->tenant_id !== $tenant->id) {
            abort(403);
        }

        $company->load([
            'owner',
            'tags',
            'contacts' => function ($q) {
                $q->limit(10); // Limit contacts listed on company profile
            },
            'parent',
            'children',
        ]);

        // Load activities and notes
        $activities = $company->activities()->with('user')->orderBy('created_at', 'desc')->get();
        $notes = $company->notes()->with('user')->orderBy('is_pinned', 'desc')->orderBy('created_at', 'desc')->get();

        // Load custom field definitions to help build the form/view on frontend
        $customFields = CustomFieldDefinition::where('tenant_id', $tenant->id)
            ->where('entity_type', 'company')
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('Companies/Show', [
            'company' => $company,
            'activities' => $activities,
            'notes' => $notes,
            'customFields' => $customFields,
        ]);
    }

    /**
     * Show the form for editing the specified company.
     */
    public function edit(Company $company): Response
    {
        $tenant = app('current.tenant');
        if ($company->tenant_id !== $tenant->id) {
            abort(403);
        }

        $company->load('tags');
        $owners = User::where('tenant_id', $tenant->id)->select('id', 'first_name', 'last_name')->get();
        $companies = Company::where('tenant_id', $tenant->id)->where('id', '!=', $company->id)->select('id', 'name')->get();
        
        $customFields = CustomFieldDefinition::where('tenant_id', $tenant->id)
            ->where('entity_type', 'company')
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('Companies/Edit', [
            'company' => $company,
            'owners' => $owners,
            'companies' => $companies,
            'customFields' => $customFields,
        ]);
    }

    /**
     * Update the specified company in storage.
     */
    public function update(Request $request, Company $company): RedirectResponse
    {
        $tenant = app('current.tenant');
        if ($company->tenant_id !== $tenant->id) {
            abort(403);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'legal_name' => ['nullable', 'string', 'max:255'],
            'domain' => ['nullable', 'string', 'max:255'],
            'industry' => ['nullable', 'string', 'max:100'],
            'company_size' => ['nullable', 'string', 'max:30'],
            'annual_revenue' => ['nullable', 'string', 'max:30'],
            'founded_year' => ['nullable', 'integer', 'min:1800', 'max:' . date('Y')],
            'company_type' => ['nullable', 'string', 'max:30'],
            'phone' => ['nullable', 'string', 'max:50'],
            'website' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'owner_id' => ['nullable', 'uuid', 'exists:users,id'],
            'parent_company_id' => ['nullable', 'uuid', 'exists:companies,id'],
            'address' => ['nullable', 'array'],
        ]);

        DB::transaction(function () use ($validated, $request, $company, $tenant) {
            $company->update($validated);

            // Handle custom fields
            $customFields = CustomFieldDefinition::where('tenant_id', $tenant->id)
                ->where('entity_type', 'company')
                ->pluck('name');

            foreach ($customFields as $field) {
                if ($request->has($field)) {
                    $company->$field = $request->input($field);
                }
            }

            $company->save();

            // Handle tags
            if ($request->has('tags')) {
                $tags = collect($request->input('tags'))->map(function ($tagName) use ($tenant) {
                    return Tag::firstOrCreate([
                        'tenant_id' => $tenant->id,
                        'name' => $tagName,
                    ]);
                });
                $company->tags()->sync($tags->pluck('id'));
            }
        });

        return redirect()->route('companies.show', $company->id)->with('success', 'Company updated successfully.');
    }

    /**
     * Remove the specified company from storage.
     */
    public function destroy(Company $company): RedirectResponse
    {
        $tenant = app('current.tenant');
        if ($company->tenant_id !== $tenant->id) {
            abort(403);
        }

        $company->delete();

        return redirect()->route('companies.index')->with('success', 'Company deleted successfully.');
    }

    /**
     * Export companies to CSV.
     */
    public function export()
    {
        $tenant = app('current.tenant');
        $companies = Company::where('tenant_id', $tenant->id)->get();

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="companies_export_' . now()->format('YmdHis') . '.csv"',
        ];

        $callback = function () use ($companies) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['Company Name', 'Legal Name', 'Domain', 'Industry', 'Size', 'Revenue', 'Founded Year', 'Type', 'Phone', 'Website']);

            foreach ($companies as $company) {
                fputcsv($file, [
                    $company->name,
                    $company->legal_name,
                    $company->domain,
                    $company->industry,
                    $company->company_size,
                    $company->annual_revenue,
                    $company->founded_year,
                    $company->company_type,
                    $company->phone,
                    $company->website,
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

        return redirect()->route('companies.import-map', [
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
            'name' => 'Company Name *',
            'legal_name' => 'Legal Name',
            'domain' => 'Domain',
            'industry' => 'Industry',
            'company_size' => 'Company Size',
            'annual_revenue' => 'Annual Revenue',
            'founded_year' => 'Founded Year',
            'company_type' => 'Company Type',
            'phone' => 'Phone',
            'website' => 'Website',
        ];

        return Inertia::render('Companies/ImportMap', [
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
            return redirect()->route('companies.index')->with('error', 'CSV file expired or not found.');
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
                ];

                foreach ($row as $index => $value) {
                    if (isset($indexToField[$index])) {
                        $data[$indexToField[$index]] = $value;
                    }
                }

                if (!empty($data['name'])) {
                    Company::create($data);
                    $importedCount++;
                }
            }
        });

        fclose($file);
        @unlink($realPath);

        return redirect()->route('companies.index')->with('success', "Successfully imported {$importedCount} companies.");
    }
}
