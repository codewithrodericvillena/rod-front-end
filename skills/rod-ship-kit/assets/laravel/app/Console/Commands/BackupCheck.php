<?php

namespace App\Console\Commands;

use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use ZipArchive;

// A backup nobody restored is only a hope. Makes one, restores it into the test database and compares every table.
#[Signature('backup:check')]
#[Description('Make a backup, restore it into the test database and compare every table')]
class BackupCheck extends Command
{
    public function handle(): int
    {
        $source = BackupRun::database();
        $target = (string) config('database.testing_database');

        // The target is emptied, so it must be the test database and nothing else.
        if ($this->laravel->isProduction() || ! Str::endsWith($target, '_testing') || $target === $source) {
            $this->error('Runs only outside production, and only into a separate database whose name ends in _testing (DB_TESTING_DATABASE).');

            return self::FAILURE;
        }

        $folder = storage_path('framework/backup-check-'.Str::random(8));
        File::ensureDirectoryExists($folder);

        try {
            $this->call('backup:run', ['--path' => $folder]);
            $before = $this->fingerprints($source);

            $zip = new ZipArchive;
            $zip->open(File::glob("$folder/*.zip")[0], ZipArchive::RDONLY);
            $zip->extractTo($folder);
            $zip->close();

            $connection = config('database.connections.'.config('database.default'));
            config(['database.connections.restored' => [...$connection, 'database' => $target]]);
            Schema::connection('restored')->dropAllTables();
            Schema::connection('restored')->dropAllViews();

            $sql = fopen("$folder/database.sql", 'r');
            BackupRun::mysql('mysql', ['--default-character-set=utf8mb4'], $target, $sql);
            fclose($sql);

            $after = $this->fingerprints($target, 'restored');
            $uploads = storage_path('app/private');
            foreach (File::isDirectory($uploads) ? File::allFiles($uploads) : [] as $file) {
                $before["file {$file->getRelativePathname()}"] = md5_file($file->getPathname());
                $copy = "$folder/uploads/{$file->getRelativePathname()}";
                $after["file {$file->getRelativePathname()}"] = File::exists($copy) ? md5_file($copy) : 'missing';
            }
        } finally {
            File::deleteDirectory($folder);
        }

        $different = array_keys(array_diff_assoc($before, $after) + array_diff_assoc($after, $before));
        if ($different !== [] || $before === []) {
            $this->error('The restored copy differs: '.(implode(', ', $different) ?: 'there are no tables'));

            return self::FAILURE;
        }

        $this->info('Restored and compared '.count($before).' tables and files: all identical.');

        return self::SUCCESS;
    }

    /** @return array<string, string> */
    private function fingerprints(string $database, ?string $connection = null): array
    {
        $tables = array_column(Schema::connection($connection)->getTables($database), 'name');
        sort($tables);

        return collect($tables)
            ->reject(fn (string $table) => in_array($table, ['sessions', 'cache', 'cache_locks'], true)) // change all the time
            ->mapWithKeys(fn (string $table) => [$table => (string) DB::connection($connection)->selectOne("checksum table `$table`")->Checksum])
            ->all();
    }
}
