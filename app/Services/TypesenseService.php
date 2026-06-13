<?php

namespace App\Services;

use App\Models\Contact;
use App\Models\Company;
use Typesense\Client;
use Typesense\Exceptions\ObjectNotFound;
use Illuminate\Support\Facades\Log;

class TypesenseService
{
    protected ?Client $client = null;

    public function __construct()
    {
        $host = env('TYPESENSE_HOST');
        if ($host) {
            $this->client = new Client([
                'api_key' => env('TYPESENSE_API_KEY', 'corthub-typesense-key'),
                'nodes' => [
                    [
                        'host' => $host,
                        'port' => env('TYPESENSE_PORT', '8108'),
                        'protocol' => env('TYPESENSE_PROTOCOL', 'http'),
                    ],
                ],
                'connection_timeout_seconds' => 2,
            ]);
        }
    }

    /**
     * Initialize the collections schemas in Typesense if they don't exist.
     */
    public function initializeSchemas(): void
    {
        if (!$this->client) {
            return;
        }

        // 1. Contacts Collection
        try {
            $this->client->collections['contacts']->retrieve();
        } catch (ObjectNotFound $e) {
            $this->client->collections->create([
                'name' => 'contacts',
                'fields' => [
                    ['name' => 'id', 'type' => 'string'],
                    ['name' => 'tenant_id', 'type' => 'string', 'facet' => true],
                    ['name' => 'first_name', 'type' => 'string'],
                    ['name' => 'last_name', 'type' => 'string'],
                    ['name' => 'email', 'type' => 'string', 'optional' => true],
                    ['name' => 'phone', 'type' => 'string', 'optional' => true],
                    ['name' => 'job_title', 'type' => 'string', 'optional' => true],
                    ['name' => 'department', 'type' => 'string', 'optional' => true],
                ],
            ]);
        }

        // 2. Companies Collection
        try {
            $this->client->collections['companies']->retrieve();
        } catch (ObjectNotFound $e) {
            $this->client->collections->create([
                'name' => 'companies',
                'fields' => [
                    ['name' => 'id', 'type' => 'string'],
                    ['name' => 'tenant_id', 'type' => 'string', 'facet' => true],
                    ['name' => 'name', 'type' => 'string'],
                    ['name' => 'domain', 'type' => 'string', 'optional' => true],
                    ['name' => 'industry', 'type' => 'string', 'optional' => true],
                ],
            ]);
        }
    }

    /**
     * Index a model in Typesense.
     */
    public function index($model): void
    {
        if (!$this->client) {
            return;
        }

        try {
            if ($model instanceof Contact) {
                $this->client->collections['contacts']->documents->upsert([
                    'id' => $model->id,
                    'tenant_id' => $model->tenant_id,
                    'first_name' => $model->first_name,
                    'last_name' => $model->last_name,
                    'email' => $model->email ?? '',
                    'phone' => $model->phone ?? '',
                    'job_title' => $model->job_title ?? '',
                    'department' => $model->department ?? '',
                ]);
            } elseif ($model instanceof Company) {
                $this->client->collections['companies']->documents->upsert([
                    'id' => $model->id,
                    'tenant_id' => $model->tenant_id,
                    'name' => $model->name,
                    'domain' => $model->domain ?? '',
                    'industry' => $model->industry ?? '',
                ]);
            }
        } catch (\Exception $e) {
            Log::error("Typesense index error: " . $e->getMessage());
        }
    }

    /**
     * Delete a model from Typesense index.
     */
    public function delete($model): void
    {
        if (!$this->client) {
            return;
        }

        try {
            if ($model instanceof Contact) {
                $this->client->collections['contacts']->documents[$model->id]->delete();
            } elseif ($model instanceof Company) {
                $this->client->collections['companies']->documents[$model->id]->delete();
            }
        } catch (ObjectNotFound $e) {
            // Document already deleted or not indexed
        } catch (\Exception $e) {
            Log::error("Typesense delete error: " . $e->getMessage());
        }
    }

    /**
     * Search contacts in Typesense, returning matching IDs.
     */
    public function searchContacts(string $query, string $tenantId): array
    {
        if (!$this->client || empty($query)) {
            return [];
        }

        try {
            $searchParameters = [
                'q' => $query,
                'query_by' => 'first_name,last_name,email,phone,job_title,department',
                'filter_by' => "tenant_id:={$tenantId}",
                'per_page' => 100,
            ];

            $results = $this->client->collections['contacts']->documents->search($searchParameters);

            return collect($results['hits'])->pluck('document.id')->toArray();
        } catch (\Exception $e) {
            Log::error("Typesense search contacts error: " . $e->getMessage());
            return [];
        }
    }

    /**
     * Search companies in Typesense, returning matching IDs.
     */
    public function searchCompanies(string $query, string $tenantId): array
    {
        if (!$this->client || empty($query)) {
            return [];
        }

        try {
            $searchParameters = [
                'q' => $query,
                'query_by' => 'name,domain,industry',
                'filter_by' => "tenant_id:={$tenantId}",
                'per_page' => 100,
            ];

            $results = $this->client->collections['companies']->documents->search($searchParameters);

            return collect($results['hits'])->pluck('document.id')->toArray();
        } catch (\Exception $e) {
            Log::error("Typesense search companies error: " . $e->getMessage());
            return [];
        }
    }
}
