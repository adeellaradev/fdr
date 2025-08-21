<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\Order;
use App\Models\Company;
use App\Models\User;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('outbound_logs', function (Blueprint $table) {
            $table->id(); // log_id
            $table->foreignIdFor(Order::class, 'order_id')->constrained()->cascadeOnDelete();
            $table->string('order_no')->nullable();
            $table->string('dc_code')->nullable();
            $table->foreignIdFor(Company::class, 'company_id')->constrained()->cascadeOnDelete();
            $table->date('shipped_date')->nullable();
            $table->string('shipping_account')->nullable();
            $table->date('order_date')->nullable();
            $table->date('receive_date')->nullable();
            $table->string('status')->nullable();
            $table->boolean('rush_order')->default(false);
            $table->text('pack_slip_comment')->nullable();
            $table->text('packing_instructions')->nullable();
            $table->string('bill_type')->nullable();
            $table->string('bill_account_no')->nullable();
            $table->string('ship_name1')->nullable();
            $table->string('ship_name2')->nullable();
            $table->string('ship_address1')->nullable();
            $table->string('ship_address2')->nullable();
            $table->string('ship_country')->nullable();
            $table->string('ship_state')->nullable();
            $table->string('ship_city')->nullable();
            $table->string('ship_zipcode')->nullable();
            $table->string('ship_email')->nullable();
            $table->string('ship_phone')->nullable();
            $table->string('cust_po_no')->nullable();
            $table->string('bill_name1')->nullable();
            $table->string('bill_name2')->nullable();
            $table->string('bill_address1')->nullable();
            $table->string('bill_address2')->nullable();
            $table->string('bill_country')->nullable();
            $table->string('bill_state')->nullable();
            $table->string('bill_city')->nullable();
            $table->string('bill_zipcode')->nullable();
            $table->string('bill_phone')->nullable();
            $table->boolean('cod')->default(false);
            $table->decimal('order_cod_value', 12, 2)->nullable();
            $table->decimal('cod_payment', 12, 2)->nullable();
            $table->decimal('cod_ship_cost', 12, 2)->nullable();
            $table->string('box_id')->nullable();
            $table->string('pallet_id')->nullable();
            $table->integer('sku_qty')->nullable();
            $table->decimal('box_weight', 12, 2)->nullable();
            $table->decimal('cost0', 12, 2)->nullable();
            $table->string('tracking_no')->nullable();
            $table->decimal('box_cube', 12, 2)->nullable();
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
            //$table->foreignId('sku_id')->nullable()->constrained('skus')->nullOnDelete();
            $table->string('product_code')->nullable();
            $table->boolean('oversize_sku')->default(false);
            $table->boolean('heavy_sku')->default(false);
            $table->decimal('ship_ins_value', 12, 2)->nullable();
            $table->string('uom1_type')->nullable();
            $table->integer('uom1_qty')->nullable();
            $table->integer('uom2_qty')->nullable();
            $table->integer('uom3_qty')->nullable();
            $table->integer('uom4_qty')->nullable();
            //$table->foreignId('carrier_id')->nullable()->constrained('carriers')->nullOnDelete();
            $table->string('shipping_carrier_code')->nullable();
            $table->string('shipping_carrier_name')->nullable();
            //$table->foreignId('ship_method_id')->nullable()->constrained('ship_methods')->nullOnDelete();
            $table->string('shipping_method_code')->nullable();
            $table->string('saga_scac_code')->nullable();
           /* $table->string('ltl_carrier')->nullable();
            $table->string('carrier_pickup_no')->nullable();
            $table->string('scac_code')->nullable();
            $table->date('pickup_date')->nullable();
            $table->string('bol_no')->nullable();
            $table->string('routing_id')->nullable();
            $table->decimal('order_total_billed', 12, 2)->nullable();
            $table->decimal('order_total_actual', 12, 2)->nullable();
            $table->integer('order_count')->nullable();
            $table->decimal('billing_item_fee', 12, 2)->nullable();
            $table->decimal('billing_line_fee', 12, 2)->nullable();
            $table->integer('num_of_picks')->nullable();
            $table->integer('num_of_lines')->nullable();
            $table->decimal('order_dollar', 12, 2)->nullable();
            $table->decimal('pick_dollar', 12, 2)->nullable();
            $table->decimal('line_dollar', 12, 2)->nullable();
            $table->decimal('rush_dollar', 12, 2)->nullable();
            $table->decimal('surcharge_dollar_overweight', 12, 2)->nullable();
            $table->decimal('surcharge_dollar_oversize', 12, 2)->nullable();
            $table->decimal('combine_dollar', 12, 2)->nullable();
            $table->decimal('build_pallet_dollar', 12, 2)->nullable();
            $table->decimal('custom_doc_dollar', 12, 2)->nullable();
            $table->integer('printing_count')->nullable();
            $table->decimal('printing_dollar', 12, 2)->nullable();
            $table->decimal('add_validation_dollar', 12, 2)->nullable();
            $table->decimal('box_insurance_value', 12, 2)->nullable();
            $table->decimal('box_insurance_fee', 12, 2)->nullable();*/
            $table->boolean('used_pack_instructions')->default(false);
            $table->string('channel')->nullable();
            $table->boolean('shipment_done')->default(false);
            $table->string('action_status')->nullable();
            $table->foreignIdFor(User::class, 'action_user_id')->nullable()->constrained()->nullOnDelete();
            $table->dateTime('action_date')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('outbound_logs');
    }
};
