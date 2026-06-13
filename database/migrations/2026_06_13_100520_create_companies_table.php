<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('companies', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('tenant_id');
            $table->uuid('owner_id')->nullable(); // assigned rep
            $table->string('name', 255);
            $table->string('legal_name', 255)->nullable();
            $table->string('domain', 255)->nullable();
            $table->string('industry', 100)->nullable();
            $table->string('company_size', 30)->nullable(); // e.g., 1-10, 11-50
            $table->string('annual_revenue', 30)->nullable();
            $table->smallInteger('founded_year')->nullable();
            $table->string('company_type', 30)->nullable();
            $table->string('logo_path', 500)->nullable();
            $table->jsonb('address')->default('{}');
            $table->string('phone', 50)->nullable();
            $table->string('website', 255)->nullable();
            $table->text('description')->nullable();
            $table->uuid('parent_company_id')->nullable();
            $table->timestamps();
            $table->softDeletes();

            // Foreign keys & Indexes
            $table->foreign('tenant_id')->references('id')->on('tenants')->onDelete('cascade');
            $table->foreign('owner_id')->references('id')->on('users')->onDelete('set null');

            $table->index(['tenant_id', 'domain']);
            $table->index(['tenant_id', 'owner_id']);
        });

        // Add self-referencing foreign key after primary key has been established
        Schema::table('companies', function (Blueprint $table) {
            $table->foreign('parent_company_id')->references('id')->on('companies')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('companies');
    }
};
