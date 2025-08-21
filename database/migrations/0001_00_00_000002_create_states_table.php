<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\Country;
return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('states', function (Blueprint $table) {
            $table->id();

            // Foreign key to countries table
            $table->foreignIdFor(Country::class, 'country_id')->constrained()->cascadeOnDelete();

            $table->string('code')->nullable();               // e.g., CA for California
            $table->string('name');                           // State/Province name
            $table->unsignedInteger('sort_id')->nullable();   // Optional sorting order
            
            $table->enum('status', ['active', 'inactive'])->default('active')->index();
            // Auditing columns
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('states');
    }
};
