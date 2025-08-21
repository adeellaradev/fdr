<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\Product;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_images', function (Blueprint $table) {
            $table->id();
            $table->foreignIdFor(Product::class, 'product_id')->constrained()->cascadeOnDelete();   // deletes images when product is deleted
            $table->string('title', 100);
            $table->string('image_name', 100);
            $table->string('image_url', 250);
            $table->timestamps();       // created_at & updated_at
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_images');
    }
};
