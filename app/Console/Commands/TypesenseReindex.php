<?php

namespace App\Console\Commands;

use App\Models\Contact;
use App\Models\Company;
use App\Services\TypesenseService;
use Illuminate\Console\Command;

class TypesenseReindex extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'search:reindex';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Initialize Typesense search schemas and reindex all contacts and companies';

    /**
     * Execute the console command.
     */
    public function handle(TypesenseService $typesense)
    {
        $this->info("Initializing Typesense schemas...");
        $typesense->initializeSchemas();
        $this->info("Schemas initialized successfully.");

        // Contacts reindexing
        $this->info("Indexing contacts...");
        $contacts = Contact::all();
        $contactCount = 0;
        foreach ($contacts as $contact) {
            $typesense->index($contact);
            $contactCount++;
        }
        $this->info("Successfully indexed {$contactCount} contacts.");

        // Companies reindexing
        $this->info("Indexing companies...");
        $companies = Company::all();
        $companyCount = 0;
        foreach ($companies as $company) {
            $typesense->index($company);
            $companyCount++;
        }
        $this->info("Successfully indexed {$companyCount} companies.");

        $this->info("All search indexes are up to date!");
    }
}
