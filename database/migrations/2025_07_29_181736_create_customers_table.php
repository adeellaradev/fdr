<?php

use App\Models\Company;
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
        Schema::create('customers', function (Blueprint $table) {
            $table->id();
            $table->foreignIdFor(Company::class)->constrained()->cascadeOnDelete();
            $table->string('customer_id')->index();
            $table->string('email')->nullable();
            $table->string('first_name')->nullable();
            $table->string('last_name')->nullable();
            $table->string('phone')->nullable();
            $table->json('addresses')->nullable(); // Store shipping/billing addresses
            $table->boolean('accepts_marketing')->default(false);
            $table->string('state')->nullable(); // enabled, disabled, invited, declined
            $table->integer('orders_count')->default(0);
            $table->decimal('total_spent', 10, 2)->default(0);
            $table->string('currency', 3)->default('USD');
            $table->string('shop_url'); // To identify which store
            $table->timestamp('shopify_created_at')->nullable();
            $table->timestamp('shopify_updated_at')->nullable();
            $table->json('tags')->nullable();
            $table->text('note')->nullable();
            $table->boolean('verified_email')->default(false);
            $table->json('raw_data')->nullable(); // Store full Shopify response
            $table->timestamps();

            // Ensure unique customer per company per shop
            $table->unique(['company_id', 'customer_id', 'shop_url'], 'unique_customer_per_company_shop');
            $table->index(['company_id', 'shop_url']);
            $table->index(['email', 'company_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('customers');
    }
};
