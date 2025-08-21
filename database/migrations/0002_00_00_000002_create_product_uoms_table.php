<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\Product;
use App\Models\UomType;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_uoms', function (Blueprint $table) {
            $table->id();

            // Foreign key to products table
            $table->foreignIdFor(Product::class, 'product_id')->constrained() ->cascadeOnDelete();

            // Foreign key to uom_types table
            $table->foreignIdFor(UomType::class, 'uom_type_id')->constrained()->cascadeOnDelete();

            $table->string('type', 50);
            $table->decimal('qty', 12, 2)->nullable();
            $table->decimal('weight', 12, 2)->nullable();
            $table->decimal('length', 12, 2)->nullable();
            $table->decimal('width', 12, 2)->nullable();
            $table->decimal('height', 12, 2)->nullable();
            $table->decimal('cube', 12, 2)->nullable();
            $table->string('alias1', 100)->nullable();
            $table->string('alias2', 100)->nullable();
            $table->string('alias3', 100)->nullable();
            $table->string('alias4', 100)->nullable();
            $table->string('alias5', 100)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_uoms');
    }
};
