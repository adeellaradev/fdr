<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\User;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('box_sizes', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description')->nullable();
            $table->decimal('box_l', 8, 2)->nullable();
            $table->decimal('box_w', 8, 2)->nullable();
            $table->decimal('box_h', 8, 2)->nullable();
            $table->decimal('box_cube', 10, 4)->nullable();
            $table->decimal('packaging_weight', 10, 4)->nullable();
            $table->integer('sort_id')->nullable();
            $table->enum('status', ['active', 'inactive'])->default('active')->index();
            $table->timestamps();

            $table->foreignIdFor(User::class, 'created_by')->nullable()->constrained()->nullOnDelete();
            $table->foreignIdFor(User::class, 'updated_by')->nullable()->constrained()->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('box_sizes');
    }
};
