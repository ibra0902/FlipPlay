<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class OwnCollection
{
    public function handle(Request $request, Closure $next): Response
    {
        $owner = $request->route('user');
        abort_unless($request->user()->is($owner), 403, 'Koleksi ini milik pengguna lain.');

        return $next($request);
    }
}
