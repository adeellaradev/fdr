<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\User;
use App\Models\Company;
use App\Models\CompanyLocation;
use App\Models\Product;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inventory', function (Blueprint $table) {
            $table->id();

            // Relations
            //$table->foreignIdFor(Company::class, 'fco_id')->nullable()->constrained()->nullOnDelete();
            //$table->foreignIdFor(CompanyLocation::class, 'fco_loc_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignIdFor(Company::class, 'company_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignIdFor(Product::class, 'product_id')->constrained()->cascadeOnDelete();

            // Inventory quantities
            $table->decimal('qty_instock', 12, 2)->default(0);
            $table->decimal('qty_committed', 12, 2)->default(0);
            $table->decimal('qty_back_ordered', 12, 2)->default(0);
            $table->decimal('qty_dmg', 12, 2)->default(0);   // damaged
            $table->decimal('qty_xfr', 12, 2)->default(0);   // transfer qty


            // Audit
            $table->timestamps();
            $table->foreignIdFor(User::class, 'created_by')->nullable()->constrained()->nullOnDelete();
            $table->foreignIdFor(User::class, 'updated_by')->nullable()->constrained()->nullOnDelete();

            // Unique constraint
            //$table->unique(['company_id', 'product_id'], 'inv_unique_idx');
            //$table->unique(['fco_id', 'fco_loc_id', 'company_id', 'product_id'], 'inv_unique_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventory');
    }
};
