<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\User;

return new class extends Migration
{
    public function up()
    {
        Schema::create('uom_types', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique(); // Unique constraint added
            $table->string('name');
            $table->text('description')->nullable();
            $table->integer('sort_id')->nullable();
            $table->enum('status', ['active', 'inactive'])->default('active')->index();
            $table->timestamps();
            
            $table->foreignIdFor(User::class, 'created_by')
                  ->nullable()
                  ->constrained('users')
                  ->nullOnDelete();

            $table->foreignIdFor(User::class, 'updated_by')
                  ->nullable()
                  ->constrained('users')
                  ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('uom_types');
    }
};
