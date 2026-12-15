<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Routing\Route as RoutingRoute;
use Illuminate\Support\Facades\Route;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/*
 * Who may open what, for every address of the system. Copy the page table of docs/ship/architecture.md here.
 * A new address that is not listed makes this test fail, so nobody can forget its access rule.
 */
class AccessTest extends TestCase
{
    use RefreshDatabase;

    private const ROLES = ['admin', 'staff'];

    // Open without login, by route name. The same list as publicRoutes in docs/ship/gate.json.
    private const PUBLIC = ['login', 'login.store'];

    // Route name => roles that may use it.
    private const ACCESS = [
        'logout' => self::ROLES,
        // 'items.index' => ['admin', 'staff'],
        // 'items.destroy' => ['admin'],
    ];

    private function userWith(string $role): User
    {
        return User::factory()->create()->assignRole($role);
    }

    /** Makes the record an address needs, so that a refusal is about access and not about a missing record. */
    private function record(string $parameter, User $for): mixed
    {
        return match ($parameter) {
            // 'item' => Item::factory()->create(['branch_id' => $for->branch_id]),
            default => $this->fail("Add a record for {{$parameter}} to AccessTest::record()."),
        };
    }

    /** @return list<RoutingRoute> */
    private function routes(): array
    {
        return array_values(array_filter(iterator_to_array(Route::getRoutes()), fn (RoutingRoute $route) => in_array('web', $route->gatherMiddleware(), true)));
    }

    public function test_every_address_has_an_access_rule(): void
    {
        $names = array_map(fn (RoutingRoute $route) => $route->getName() ?? $route->methods()[0].' /'.$route->uri().' has no name', $this->routes());

        $this->assertSame([], array_values(array_diff($names, self::PUBLIC, array_keys(self::ACCESS))));
    }

    public function test_visitors_are_sent_to_the_login_page(): void
    {
        $wrong = [];
        foreach ($this->routes() as $route) {
            if (in_array($route->getName(), self::PUBLIC, true)) {
                continue;
            }
            $address = '/'.preg_replace('/\{[^}]+\}/', '1', $route->uri());
            $response = $this->call($route->methods()[0], $address);
            if ($response->headers->get('Location') !== route('login')) {
                $wrong[] = "{$route->methods()[0]} $address answered {$response->getStatusCode()}";
            }
        }

        $this->assertSame([], $wrong);
    }

    /** @return array<string, array{string}> */
    public static function roles(): array
    {
        return array_combine(self::ROLES, array_map(fn (string $role) => [$role], self::ROLES));
    }

    #[DataProvider('roles')]
    public function test_each_role_gets_only_its_own_pages(string $role): void
    {
        $wrong = [];
        foreach ($this->routes() as $route) {
            $name = (string) $route->getName();
            if (! isset(self::ACCESS[$name]) || $name === 'logout') {
                continue;
            }

            $this->app['auth']->forgetGuards();
            $user = $this->userWith($role);
            $values = array_map(fn (string $parameter) => $this->record($parameter, $user), array_combine($route->parameterNames(), $route->parameterNames()));
            $status = $this->actingAs($user)->call($route->methods()[0], route($name, $values, false))->getStatusCode();

            $allowed = in_array($role, self::ACCESS[$name], true);
            if ($allowed === in_array($status, [403, 404], true) || $status >= 500) {
                $wrong[] = "$role on $name answered $status, should be ".($allowed ? 'allowed' : 'refused');
            }
        }

        $this->assertSame([], $wrong);
    }
}
