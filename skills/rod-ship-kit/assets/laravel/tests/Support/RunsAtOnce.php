<?php

namespace Tests\Support;

use Symfony\Component\Process\Process;

/*
 * Runs the same action in several real PHP processes at the same moment, like two people pressing Save together.
 * Use it with DatabaseMigrations, not RefreshDatabase: other processes only see saved data.
 *
 *   $results = $this->atOnce(6, $user, [Stock::class, 'issue'], [$item->id, 5]);
 *
 * The action is a public static method. Each result is what it returned, or "error: <exception class>".
 */
trait RunsAtOnce
{
    protected function atOnce(int $times, ?object $user, array $action, array $arguments = []): array
    {
        $job = json_encode([
            'user' => $user?->getKey(), 'action' => $action, 'arguments' => $arguments, 'at' => microtime(true) + 4,
        ]);
        $connection = config('database.default');
        $environment = [
            'APP_ENV' => 'testing', 'CACHE_STORE' => 'array', 'DB_CONNECTION' => $connection,
            'DB_DATABASE' => config("database.connections.$connection.database"),
        ];

        $processes = array_map(function () use ($job, $environment) {
            $process = new Process([PHP_BINARY, __DIR__.'/at-once.php'], base_path(), $environment, $job);
            $process->start();

            return $process;
        }, range(1, $times));

        return array_map(function (Process $process) {
            $process->wait();
            $this->assertTrue($process->isSuccessful(), $process->getErrorOutput().$process->getOutput());

            return json_decode($process->getOutput(), true, flags: JSON_THROW_ON_ERROR);
        }, $processes);
    }
}
