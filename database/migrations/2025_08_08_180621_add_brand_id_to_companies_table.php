<?php

use App\Models\Company;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('companies', function (Blueprint $table) {

            $table->foreignIdFor(Company::class, 'parent_id')
                ->nullable()
                ->constrained()
                ->nullOnDelete();

            $table->dropColumn('parent_company');

            /*$table->dropForeign(['fco_3pl_id']);
//            $table->dropColumn('fco_3pl_id');*/
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('companies', function (Blueprint $table) {
            $table->dropForeign(['parent_id']);
            $table->dropColumn('parent_id');

            $table->string('parent_company')->nullable();

//            $table->foreignIdFor(Company::class, 'fco_3pl_id')->nullable()->constrained()->nullOnDelete();
        });
    }
};
