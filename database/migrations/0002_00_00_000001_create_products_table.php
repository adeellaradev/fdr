<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\User;
use App\Models\Country;
use App\Models\Company;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();

            // Basic info
            $table->string('code');                
            $table->foreignIdFor(Company::class, 'company_id')->nullable()->constrained()->nullOnDelete(); // FK -> companies
            $table->string('description');
            $table->string('description_customs')->nullable();

            // Composite unique index (company_id + code)
            $table->unique(['company_id', 'code']);

            // Customs / shipping
            $table->string('hs_code', 20)->nullable();             // Harmonized System code
            $table->decimal('whs_ins_value', 12, 2)->default(0);   // warehouse insurance value
            $table->decimal('ship_ins_value', 12, 2)->default(0);  // shipping insurance value
            $table->unsignedInteger('low_inv_alert')->nullable();  // inventory threshold

            // Relations
            $table->foreignIdFor(Country::class, 'country_id')->nullable()->constrained()->nullOnDelete(); // origin country

            // Product attributes
            $table->string('velocity')->nullable();          
            $table->boolean('oversize_sku')->default(false);
            $table->boolean('heavy_sku')->default(false);

            // References
            $table->string('ref1')->nullable();
            $table->string('ref2')->nullable();
            $table->string('ref3')->nullable();
            $table->string('ref4')->nullable();
            $table->string('ref5')->nullable();

            // Other details
            $table->text('comments')->nullable();
            $table->enum('status', ['active', 'inactive', 'hold'])->default('active')->index();
            $table->string('reason_on_hold')->nullable();
            $table->text('error_fields')->nullable();

            // Audit
            $table->timestamps();
            $table->foreignIdFor(User::class, 'created_by')->nullable()->constrained()->nullOnDelete();
            $table->foreignIdFor(User::class, 'updated_by')->nullable()->constrained()->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
