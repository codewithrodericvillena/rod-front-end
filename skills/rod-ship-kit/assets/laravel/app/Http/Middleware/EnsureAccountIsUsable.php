<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

// Runs on every web request, so turning an account off takes effect on its next click.
// Needs on users: deactivated_at (timestamp, nullable) and must_change_password (boolean), and in the User model
// protected $attributes = ['deactivated_at' => null, 'must_change_password' => false];  so new accounts have them at once.
class EnsureAccountIsUsable
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user?->deactivated_at !== null) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login')->with('error', 'This account is turned off. Please ask your administrator.');
        }

        if ($user?->must_change_password && ! $request->routeIs('password.*', 'logout')) {
            return redirect()->route('password.edit');
        }

        return $next($request);
    }
}
