<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('time_zones', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();   // Example: "EST"
            $table->string('name');             // Example: "Eastern Standard Time"
            $table->string('format')->nullable(); // Optional display format, e.g. "UTC-05:00"
            $table->integer('sort_id')->default(0); // For ordering
            $table->enum('status', ['active', 'inactive'])->default('active')->index(); // status enum
            $table->timestamps(); // created_at and updated_at
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('time_zones');
    }
};
