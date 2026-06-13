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
        Schema::create('contacts', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('tenant_id');
            $table->uuid('owner_id')->nullable(); // assigned rep
            $table->string('first_name', 100);
            $table->string('last_name', 100);
            $table->string('email', 255)->nullable();
            $table->string('phone', 50)->nullable();
            $table->string('job_title', 150)->nullable();
            $table->string('department', 100)->nullable();
            $table->string('avatar_path', 500)->nullable();
            $table->string('lead_status', 30)->default('new'); // new/contacted/qualified/disqualified
            $table->string('lead_source', 50)->nullable();
            $table->integer('lead_score')->default(0);
            $table->jsonb('social_profiles')->default('{}');
            $table->jsonb('addresses')->default('[]');
            $table->timestamp('last_contacted_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            // Foreign keys & Indexes
            $table->foreign('tenant_id')->references('id')->on('tenants')->onDelete('cascade');
            $table->foreign('owner_id')->references('id')->on('users')->onDelete('set null');

            $table->index(['tenant_id', 'email']);
            $table->index(['tenant_id', 'owner_id']);
            $table->index(['tenant_id', 'lead_status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('contacts');
    }
};
