<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\User;
use App\Models\ShippingCarrier;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('shipping_carrier_methods', function (Blueprint $table) {
            $table->id();
            
            // Relation to shipping_carriers
            $table->foreignIdFor(ShippingCarrier::class, 'shipping_carrier_id')
                  ->constrained()
                  ->cascadeOnDelete();

            $table->string('code')->nullable();
            $table->string('description')->nullable();
            $table->string('ref1')->nullable();
            $table->string('ref2')->nullable();
            $table->string('ref3')->nullable();
            $table->integer('sort_id')->nullable();
            $table->enum('status', ['active', 'inactive'])->default('active')->index();
            
            $table->timestamps();

            // Audit fields
            $table->foreignIdFor(User::class, 'created_by')->nullable()->constrained()->nullOnDelete();
            $table->foreignIdFor(User::class, 'updated_by')->nullable()->constrained()->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('shipping_carrier_methods');
    }
};
