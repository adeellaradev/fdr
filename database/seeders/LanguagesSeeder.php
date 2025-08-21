<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Language;
use Carbon\Carbon;

class LanguagesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = Carbon::now();

        $languages = [
            ['name' => 'English US',     'flag' => 'us.gif', 'locale' => null, 'sort_id' => 1],
            ['name' => 'English UK',     'flag' => null,     'locale' => null, 'sort_id' => 2],
            ['name' => 'Arabic',         'flag' => 'sa.gif', 'locale' => null, 'sort_id' => 3],
            ['name' => 'French',         'flag' => 'fr.gif', 'locale' => null, 'sort_id' => 4],
            ['name' => 'Hebrew',         'flag' => null,     'locale' => null, 'sort_id' => 5],
            ['name' => 'Japanese',       'flag' => 'jp.gif', 'locale' => null, 'sort_id' => 6],
            ['name' => 'Mandarin',       'flag' => null,     'locale' => null, 'sort_id' => 7],
            ['name' => 'Portuguese',     'flag' => 'br.gif', 'locale' => null, 'sort_id' => 8],
            ['name' => 'Russian',        'flag' => 'ru.gif', 'locale' => null, 'sort_id' => 9],
            ['name' => 'Spanish',        'flag' => 'es.gif', 'locale' => null, 'sort_id' => 10],
            ['name' => 'German',         'flag' => 'de.gif', 'locale' => null, 'sort_id' => 11],
        ];

        foreach ($languages as $language) {
            Language::create([
                'name'        => $language['name'],
                'flag'        => $language['flag'],
                'locale'      => $language['locale'],
                'sort_id'     => $language['sort_id'],
//                'status'      => 1,
                'created_at'  => $now,
                'updated_at'  => $now,
            ]);
        }
    }
}
