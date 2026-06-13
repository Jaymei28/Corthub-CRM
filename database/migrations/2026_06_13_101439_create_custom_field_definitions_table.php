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
        Schema::create('custom_field_definitions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('tenant_id');
            $table->string('entity_type', 50); // e.g. contact, company, deal
            $table->string('name', 100);       // e.g. internal_score
            $table->string('label', 150);      // e.g. Internal Score
            $table->string('field_type', 30);  // text, number, date, dropdown, multi_select, boolean, url, currency, textarea
            $table->jsonb('options')->nullable(); // [{value, label, color}]
            $table->text('default_value')->nullable();
            $table->boolean('is_required')->default(false);
            $table->boolean('is_visible')->default(true);
            $table->jsonb('visible_to_roles')->nullable(); // null = all roles, or array of roles
            $table->integer('sort_order')->default(0);
            $table->timestamps();

            $table->foreign('tenant_id')->references('id')->on('tenants')->onDelete('cascade');
            $table->unique(['tenant_id', 'entity_type', 'name']);
            $table->index(['tenant_id', 'entity_type']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('custom_field_definitions');
    }
};
