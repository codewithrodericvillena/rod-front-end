<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite(); // tests do not need built assets
    }

    // Runs before RefreshDatabase, so a cached or wrong config can never wipe real data.
    protected function setUpTraits()
    {
        $database = $this->app['db']->connection()->getDatabaseName();

        if (! str_ends_with($database, '_testing')) {
            throw new RuntimeException("Tests may only use a database whose name ends in _testing, not {$database}. Run: php artisan config:clear");
        }

        return parent::setUpTraits();
    }
}
