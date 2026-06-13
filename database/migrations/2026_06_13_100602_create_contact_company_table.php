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
        Schema::create('contact_company', function (Blueprint $table) {
            $table->uuid('contact_id');
            $table->uuid('company_id');
            $table->string('role', 100)->nullable();
            $table->boolean('is_primary')->default(false);
            $table->timestamps();

            $table->primary(['contact_id', 'company_id']);
            $table->foreign('contact_id')->references('id')->on('contacts')->onDelete('cascade');
            $table->foreign('company_id')->references('id')->on('companies')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('contact_company');
    }
};
