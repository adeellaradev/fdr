<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\Order;
use App\Models\User;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('order_history', function (Blueprint $table) {
            $table->id();
            
            $table->foreignIdFor(Order::class, 'order_id')->constrained()->cascadeOnDelete();
            $table->string('action_type');
            $table->text('action_detail')->nullable();
            $table->string('status_from')->nullable();
            $table->string('status_to')->nullable();
            $table->foreignIdFor(User::class, 'action_user_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamp('action_date')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_history');
    }
};
