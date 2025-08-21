<?php

use App\Models\Company;
use App\Models\User;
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
            $table->id();
            $table->string('name');
            $table->string('role')->nullable();
            $table->string('client_id')->nullable();
//            $table->string('client_name');
            $table->string('status')->nullable();
            $table->string('legal_client_name')->nullable();
            $table->string('parent_company')->nullable();
            $table->string('brand')->nullable();
            $table->string('address_1')->nullable();
            $table->string('address_2')->nullable();
            $table->string('city')->nullable();
            $table->string('state')->nullable();
            $table->string('zip_code', 20)->nullable();
            $table->string('country')->nullable();
            $table->string('phone_number', 20)->nullable();
            $table->string('email')->nullable();
            $table->string('fax', 20)->nullable();
            $table->string('site')->nullable();
            $table->boolean('is_selected')->default(0);
            $table->boolean('is_equal_ship')->default(0);
            $table->boolean('is_onboarding')->default(0);
            $table->boolean('is_vip')->default(0);
            $table->foreignIdFor(Company::class, 'fco_3pl_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamps();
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
