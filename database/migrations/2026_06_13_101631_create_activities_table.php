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
        Schema::create('activities', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('tenant_id');
            $table->uuid('user_id')->nullable(); // user who performed the action
            $table->string('type', 30);          // note, call, email, meeting, field_change, stage_change, task_complete, created
            $table->string('subject', 255)->nullable();
            $table->text('body')->nullable();
            $table->jsonb('properties')->default('{}');
            $table->boolean('is_pinned')->default(false);
            $table->string('activitable_type', 255);
            $table->uuid('activitable_id');
            $table->timestamps();

            $table->foreign('tenant_id')->references('id')->on('tenants')->onDelete('cascade');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('set null');

            $table->index(['tenant_id', 'activitable_type', 'activitable_id', 'created_at'], 'activities_lookup_idx');
            $table->index(['tenant_id', 'type']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('activities');
    }
};
