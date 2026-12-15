<?php

use Illuminate\Contracts\Console\Kernel;
use Illuminate\Contracts\Http\Kernel as HttpKernel;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

// One of the processes started by RunsAtOnce. Never runs against real data.
$job = json_decode(stream_get_contents(STDIN), true, flags: JSON_THROW_ON_ERROR);

require __DIR__.'/../../vendor/autoload.php';
$app = require __DIR__.'/../../bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

if (! str_ends_with(DB::connection()->getDatabaseName(), '_testing')) {
    fwrite(STDERR, 'Refusing to run outside a _testing database.');
    exit(2);
}

if ($job['user'] !== null) {
    Auth::onceUsingId($job['user']);
}

// Everyone starts at the same moment.
while (microtime(true) < $job['at']) {
    usleep(500);
}

try {
    if (is_string($job['action'])) {
        [$method, $address] = explode(' ', $job['action'], 2);
        $result = $app->make(HttpKernel::class)->handle(Request::create($address, $method, $job['arguments']))->getStatusCode();
    } else {
        $result = ($job['action'])(...$job['arguments']);
    }
    echo json_encode($result instanceof Model ? $result->getKey() : $result);
} catch (Throwable $error) {
    echo json_encode('error: '.$error::class);
}
