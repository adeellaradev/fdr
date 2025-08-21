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
            Schema::create('shopify_orders', function (Blueprint $table) {
                $table->id();
                $table->foreignId('company_id')->constrained()->onDelete('cascade');
                $table->string('order_id');
                $table->string('shop_url');
                $table->string('order_number');
                $table->string('name');
                $table->string('email')->nullable();
                $table->string('financial_status');
                $table->string('fulfillment_status');
                $table->string('processing_status');
                $table->string('currency');
                $table->decimal('total_price', 10, 2);
                $table->decimal('subtotal_price', 10, 2);
                $table->decimal('total_tax', 10, 2);
                $table->decimal('total_discounts', 10, 2);
                $table->decimal('total_line_items_price', 10, 2);
                $table->integer('line_items_count');
                $table->integer('total_quantity');
                $table->decimal('total_weight', 10, 2);
                $table->string('shipping_method')->nullable();
                $table->text('shipping_address')->nullable();
                $table->text('billing_address')->nullable();
                $table->string('tags')->nullable();
                $table->text('note')->nullable();
                $table->string('created_at_shopify')->nullable();
                $table->string('updated_at_shopify')->nullable();
                $table->json('raw_data')->nullable();
                $table->timestamps();
            });
        }

        public function down()
        {
            Schema::dropIfExists('shopify_orders');
        }

};
