<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\Order;
use App\Models\User;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('order_attachments', function (Blueprint $table) {
            $table->id();

            $table->foreignIdFor(Order::class, 'order_id')->constrained()->cascadeOnDelete();

            $table->string('title');
            $table->string('url')->nullable();
            $table->string('file_name')->nullable();
            $table->string('attachment_type')->nullable();

            $table->timestamps();

            $table->foreignIdFor(User::class, 'created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignIdFor(User::class, 'updated_by')->nullable()->constrained('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_attachments');
    }
};
