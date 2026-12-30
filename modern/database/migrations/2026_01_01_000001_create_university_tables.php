<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('university_records', function (Blueprint $table) {
            $table->string('type');
            $table->string('identifier');
            $table->json('content');
            $table->primary(['type', 'identifier']);
        });
        Schema::create('admissions', function (Blueprint $table) {
            $table->id();
            $table->string('workspace');
            $table->string('reference');
            $table->string('name');
            $table->string('programme');
            $table->string('document');
            $table->string('status');
            $table->timestamps();
            $table->unique(['workspace', 'reference']);
        });
        Schema::create('drafts', function (Blueprint $table) {
            $table->string('workspace')->primary();
            $table->string('name')->default('');
            $table->string('programme')->default('');
            $table->unsignedSmallInteger('chunks')->default(0);
            $table->string('reference')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('drafts');
        Schema::dropIfExists('admissions');
        Schema::dropIfExists('university_records');
    }
};
