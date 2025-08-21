<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\Inventory;
use App\Models\User;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inventory_history', function (Blueprint $table) {
            $table->id();

            // Relation to inventory
            $table->foreignIdFor(Inventory::class, 'inventory_id')->constrained('inventory')->cascadeOnDelete();

            // Action details
            $table->string('action_type', 100);         // e.g. "adjustment", "transfer", "receive", "commit"
            $table->text('action_detail')->nullable();  // Additional details or JSON

            // Status transitions
            $table->string('status_from', 50)->nullable();
            $table->string('status_to', 50)->nullable();

            // Who performed the action
            $table->foreignIdFor(User::class, 'action_user_id')->constrained('users')->cascadeOnDelete();

            // When the action happened
            $table->timestamp('action_date')->useCurrent();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventory_history');
    }
};
