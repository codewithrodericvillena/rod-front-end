<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

// Records for "php artisan speed:check". Insert the biggest tables in blocks of 1,000 with DB::table()->insert().
class SpeedSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(DatabaseSeeder::class);

        // 100,000 rows in the table that grows fastest, spread over the last two years and over all branches.
    }

    /** @return list<array{string, ?User}> every list, search, dashboard and report, with who opens it */
    public static function pages(): array
    {
        return [
            ['/', null],
        ];
    }
}
