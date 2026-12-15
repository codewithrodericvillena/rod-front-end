<?php

namespace App\Console\Commands;

use App\Models\User;
use Database\Seeders\SpeedSeeder;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Facade;
use Illuminate\Support\Str;

// Fills the test database with a large amount of records and opens the heavy pages. SpeedSeeder says which.
#[Signature('speed:check {--max-ms=500} {--max-queries=40} {--keep : Use the records that are already there}')]
#[Description('Open the heavy pages with 100,000 records and fail when one is slow or repeats queries')]
class SpeedCheck extends Command
{
    public function handle(): int
    {
        $name = config('database.default');
        $target = (string) config('database.testing_database');
        if ($this->laravel->isProduction() || ! Str::endsWith($target, '_testing')) {
            $this->error('Runs only outside production, on a database whose name ends in _testing (DB_TESTING_DATABASE).');

            return self::FAILURE;
        }

        config(["database.connections.$name.database" => $target, 'session.driver' => 'array', 'cache.default' => 'array', 'app.debug' => false]);
        DB::purge($name);

        if (! $this->option('keep')) {
            $this->call('migrate:fresh', ['--seed' => true, '--seeder' => SpeedSeeder::class, '--force' => true]);
        }

        $rows = [];
        $bad = 0;
        foreach (SpeedSeeder::pages() as [$path, $user]) {
            $this->visit($path, $user); // the first visit fills compiled views, it does not count
            $runs = array_map(fn () => $this->visit($path, $user), range(1, 5));
            usort($runs, fn (array $a, array $b) => $a['ms'] <=> $b['ms']);
            ['ms' => $ms, 'status' => $status, 'queries' => $queries, 'repeated' => $repeated] = $runs[2];

            $why = array_filter([
                $status !== 200 ? "answered $status" : null,
                $ms > (int) $this->option('max-ms') ? 'slow' : null,
                $queries > (int) $this->option('max-queries') ? 'many queries' : null,
                $repeated > 5 ? 'repeated query' : null,
            ]);
            $bad += $why === [] ? 0 : 1;
            $rows[] = [$path, round($ms).' ms', $queries, $repeated, $why === [] ? 'ok' : implode(', ', $why)];
        }

        $this->table(['Page', 'Middle of 5 visits', 'Queries', 'Same query repeated', 'Result'], $rows);

        return $bad === 0 && $rows !== [] ? self::SUCCESS : self::FAILURE;
    }

    /** @return array{ms: float, status: int, queries: int, repeated: int} */
    private function visit(string $path, ?User $user): array
    {
        $seen = [];
        $this->laravel['auth']->forgetGuards();
        if ($user !== null) {
            $this->laravel['auth']->guard('web')->setUser($user->fresh());
        }
        DB::flushQueryLog();
        DB::enableQueryLog();
        Facade::clearResolvedInstance('request');

        $start = hrtime(true);
        $status = $this->laravel->make(Kernel::class)->handle(Request::create(config('app.url').$path))->getStatusCode();
        $ms = (hrtime(true) - $start) / 1e6;

        foreach (DB::getQueryLog() as $query) {
            $seen[$query['query']] = ($seen[$query['query']] ?? 0) + 1;
        }
        DB::disableQueryLog();

        return ['ms' => $ms, 'status' => $status, 'queries' => array_sum($seen), 'repeated' => $seen === [] ? 0 : max($seen)];
    }
}
