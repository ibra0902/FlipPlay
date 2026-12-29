<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create($request->validated())->refresh();

        return response()->json(['user' => $this->profile($user)], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $guard = auth('api');
        $token = $guard->attempt($request->validated());

        if (! $token) {
            return response()->json(['message' => 'Email atau password salah.'], 401);
        }

        return response()->json([
            'token' => $token,
            'token_type' => 'bearer',
            'expires_in' => $guard->factory()->getTTL() * 60,
            'user' => $this->profile($guard->user()),
        ]);
    }

    public function me(): JsonResponse
    {
        return response()->json(['user' => $this->profile(auth('api')->user())]);
    }

    public function logout(): JsonResponse
    {
        auth('api')->logout();

        return response()->json(['message' => 'Logout berhasil.']);
    }

    private function profile(User $user): array
    {
        return $user->only(['id', 'name', 'email', 'role']);
    }
}
