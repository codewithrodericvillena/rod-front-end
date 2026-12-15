<?php

namespace App\Console\Commands;

use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use RuntimeException;
use Symfony\Component\Process\Process;
use ZipArchive;

// One zip with the whole MySQL or MariaDB database and every uploaded file. Works on Linux and Windows.
#[Signature('backup:run {--keep=14 : Days to keep old backups} {--path= : Folder to write to, default storage/app/backups}')]
#[Description('Back up the database and the uploaded files to one zip file')]
class BackupRun extends Command
{
    public function handle(): int
    {
        $folder = $this->option('path') ?: storage_path('app/backups');
        File::ensureDirectoryExists($folder, 0700);
        $name = $folder.DIRECTORY_SEPARATOR.'backup-'.now()->format('Y-m-d-His');

        try {
            self::dump("$name.sql");
            self::zip("$name.zip", "$name.sql");
        } finally {
            File::delete("$name.sql");
        }

        foreach (File::glob("$folder/backup-*.zip") as $old) {
            if (File::lastModified($old) < now()->subDays((int) $this->option('keep'))->getTimestamp()) {
                File::delete($old);
            }
        }

        $this->info("Saved $name.zip (".round(File::size("$name.zip") / 1024).' KB). Copy it to another machine.');

        return self::SUCCESS;
    }

    public static function dump(string $file): void
    {
        self::mysql('mysqldump', ['--single-transaction', '--quick', '--routines', '--triggers', '--default-character-set=utf8mb4', "--result-file=$file"], self::database());
    }

    public static function database(): string
    {
        return config('database.connections.'.config('database.default').'.database');
    }

    /**
     * The password goes through the environment, so it never shows in the process list.
     *
     * @param  list<string>  $options
     */
    public static function mysql(string $program, array $options, string $database, mixed $input = null): string
    {
        $connection = config('database.connections.'.config('database.default'));
        if (! in_array($connection['driver'], ['mysql', 'mariadb'], true)) {
            throw new RuntimeException('Backups need MySQL or MariaDB.');
        }

        $folder = rtrim((string) config('database.tools_path'), '/\\');
        $process = new Process(
            [$folder === '' ? $program : "$folder/$program", "--host={$connection['host']}", "--port={$connection['port']}", "--user={$connection['username']}", ...$options, $database],
            env: ['MYSQL_PWD' => (string) $connection['password']],
            input: $input,
            timeout: 3600,
        );
        $process->run();

        if (! $process->isSuccessful()) {
            throw new RuntimeException("$program failed: ".trim($process->getErrorOutput())."\nIf it was not found, set DB_TOOLS_PATH in .env to the folder that holds $program.");
        }

        return $process->getOutput();
    }

    /** @return array<string, string> name in the zip => file on the disk */
    public static function files(): array
    {
        $files = [];
        foreach (['private', 'public'] as $disk) {
            $folder = storage_path("app/$disk");
            foreach (File::isDirectory($folder) ? File::allFiles($folder) : [] as $file) {
                $files["uploads/$disk/".str_replace('\\', '/', $file->getRelativePathname())] = $file->getPathname();
            }
        }

        return $files;
    }

    private static function zip(string $target, string $sql): void
    {
        $zip = new ZipArchive;
        if ($zip->open($target, ZipArchive::CREATE | ZipArchive::EXCL) !== true) {
            throw new RuntimeException("Could not create $target.");
        }
        $zip->addFile($sql, 'database.sql');

        foreach (self::files() as $name => $path) {
            $zip->addFile($path, $name);
        }

        if (! $zip->close()) {
            File::delete($target);
            throw new RuntimeException("Could not write $target. Is the disk full?");
        }
    }
}
