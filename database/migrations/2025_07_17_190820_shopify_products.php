<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
    {
        Schema::create('shopify_products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->onDelete('cascade');
            $table->string('shop_url');
            $table->string('product_id');
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('vendor')->nullable();
            $table->string('product_type')->nullable();
            $table->string('handle')->nullable();
            $table->string('status');
            $table->decimal('price', 10, 2);
            $table->string('image_url')->nullable();
            $table->integer('inventory_quantity');
            $table->string('tags')->nullable();
            $table->integer('variants_count');
            $table->string('created_at_shopify')->nullable();
            $table->string('updated_at_shopify')->nullable();
            $table->json('raw_data')->nullable();
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('shopify_products');
    }
};
