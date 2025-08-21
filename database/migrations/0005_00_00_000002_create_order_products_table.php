<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('order_products', function (Blueprint $table) {
            $table->id();

            // Foreign keys
            $table->foreignIdFor(Order::class, 'order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignIdFor(Product::class, 'product_id')->constrained('products')->cascadeOnDelete();

            // Product quantity
            $table->integer('product_qty')->default(1);

            // Reference fields
            $table->string('ref1')->nullable();
            $table->string('ref2')->nullable();
            $table->string('ref3')->nullable();
            $table->string('ref4')->nullable();
            $table->string('ref5')->nullable();
            $table->string('ref6')->nullable();
            $table->string('ref7')->nullable();
            $table->string('ref8')->nullable();
            $table->string('ref9')->nullable();
            $table->string('ref10')->nullable();

            // Audit fields
            $table->timestamps(); // created_at & updated_at
            $table->foreignIdFor(User::class, 'created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignIdFor(User::class, 'updated_by')->nullable()->constrained('users')->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('order_products');
    }
};
