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
        Schema::create('currencies', function (Blueprint $table) {
            $table->id();
            $table->string('code');
            $table->string('name');
            $table->string('num')->nullable();
            $table->string('e')->nullable();

            $table->foreignIdFor(Country::class, 'country_id')->nullable()->constrained()->nullOnDelete();

            $table->integer('sort_id')->default(0);
            $table->enum('status', ['active', 'inactive'])->default('active')->index(); // status enum
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('currencies');
    }
};
