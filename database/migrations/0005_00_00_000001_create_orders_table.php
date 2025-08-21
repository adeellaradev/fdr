<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\User;
use App\Models\Customer;
use App\Models\ShippingCarrierMethod;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();

            $table->string('order_no')->unique();
            $table->string('channel')->nullable();
            $table->string('file_name')->nullable();
            $table->string('connector_code')->nullable();

            // Foreign keys in one line
            $table->foreignIdFor(ShippingCarrierMethod::class, 'shipping_carrier_method_id')->nullable()->constrained()->nullOnDelete();
            //$table->foreignIdFor(Customer::class, 'customer_id')->nullable()->constrained()->nullOnDelete();

            $table->decimal('ord_weight', 10, 2)->nullable();
            $table->boolean('rush_order')->default(false);

            $table->string('cust_po_no')->nullable();
            $table->text('pack_slip_comment')->nullable();
            $table->text('packing_instructions')->nullable();

            $table->string('bill_type')->nullable();
            $table->string('bill_account_no')->nullable();
            $table->string('bill_name1')->nullable();
            $table->string('bill_name2')->nullable();
            $table->string('bill_address1')->nullable();
            $table->string('bill_address2')->nullable();
            $table->string('bill_country', 100)->nullable();
            $table->string('bill_state', 100)->nullable();
            $table->string('bill_city', 100)->nullable();
            $table->string('bill_zipcode', 20)->nullable();
            $table->string('bill_phone', 50)->nullable();

            $table->boolean('cod')->default(false);
            $table->decimal('order_cod_value', 10, 2)->nullable();
            $table->string('cod_payment')->nullable();
            $table->decimal('cod_ship_cost', 10, 2)->nullable();

            $table->string('status')->default('pending');

            $table->timestamp('shipped_date')->nullable();
            $table->foreignIdFor(User::class, 'shipped_user_id')->nullable()->constrained()->nullOnDelete();

            $table->string('packing_type')->nullable();

            $table->timestamp('ship_start_date')->nullable();
            $table->timestamp('ship_end_date')->nullable();

            $table->decimal('loc_distance', 10, 2)->nullable();
            $table->string('nearby')->nullable();

            $table->boolean('auto_created_order')->default(false);
            $table->timestamp('due_by_date')->nullable();
            $table->decimal('lat', 10, 6)->nullable();
            $table->decimal('lon', 10, 6)->nullable();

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

            $table->timestamps();

            // Audit fields
            $table->foreignIdFor(User::class, 'created_by')->nullable()->constrained()->nullOnDelete();
            $table->foreignIdFor(User::class, 'updated_by')->nullable()->constrained()->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
