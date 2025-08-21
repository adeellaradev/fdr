<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    protected array $tableNames = [
        'box_sizes',
        'companies',
        'company_locations',
        'customers',
        'shopify_products',
        'shopify_orders',
        'shopify_stores',
    ];

    public function up(): void
    {
        foreach ($this->tableNames as $tableName) {
            Schema::table($tableName, function (Blueprint $table) use ($tableName) {
                if (!Schema::hasColumn($tableName, 'status')) {
                    $table->string('status')->nullable();
                }

                if (!Schema::hasColumn($tableName, 'sort_id')) {
                    $table->integer('sort_id')->nullable();
                }

                if (!Schema::hasColumn($tableName, 'created_by')) {
                    $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
                }

                if (!Schema::hasColumn($tableName, 'updated_by')) {
                    $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
                }

                if (!Schema::hasColumn($tableName, 'deleted_at')) {
                    $table->softDeletes();
                }
            });
        }
    }

    public function down(): void
    {
        foreach ($this->tableNames as $tableName) {
            Schema::table($tableName, function (Blueprint $table) {
                $table->dropSoftDeletes();

                $table->dropColumn(['status', 'sort_id']);

                if (Schema::hasColumn($table->getTable(), 'created_by')) {
                    $table->dropConstrainedForeignId('created_by');
                }

                if (Schema::hasColumn($table->getTable(), 'updated_by')) {
                    $table->dropConstrainedForeignId('updated_by');
                }
            });
        }
    }
};
