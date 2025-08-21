<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use App\Models\User;
use App\Models\Country;
use App\Models\Language;
use App\Models\TimeZone;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();

            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->rememberToken();
            
            // Personal details
            $table->string('salutation')->nullable();  // e.g., Mr, Ms, Dr
            $table->string('title')->nullable();       // e.g., CEO, Manager
            $table->string('first_name');
            $table->string('last_name');

            // Contact details
            $table->string('address1')->nullable();
            $table->string('address2')->nullable();
            $table->string('city')->nullable();        // New: city name (direct string)
            $table->string('state')->nullable();       // New: state name (direct string)
            $table->string('zipcode')->nullable();     // Zip/postal code
            $table->foreignIdFor(Country::class, 'country_id')->nullable()->constrained()->nullOnDelete(); // FK to countries table
            $table->string('phone')->nullable();
            $table->string('mobile')->nullable();
            $table->string('fax')->nullable();
            $table->string('photo')->nullable();  // e.g., URL or filename
            $table->string('preferred_contact_method')->nullable(); // e.g., email, phone

            // Dates
            $table->date('birthday_date')->nullable();
            $table->date('start_date')->nullable();

            // Optional extra FKs
            $table->foreignIdFor(Language::class, 'language_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignIdFor(TimeZone::class, 'time_zone_id')->nullable()->constrained('time_zones')->nullOnDelete();

            // Sorting & status
            $table->integer('sort_id')->default(0);
            $table->enum('status', ['active', 'inactive'])->default('active')->index();

            // Audit fields
            $table->timestamps();
            $table->foreignIdFor(User::class, 'created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignIdFor(User::class, 'updated_by')->nullable()->constrained('users')->nullOnDelete();
        });

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('users');
    }
};
