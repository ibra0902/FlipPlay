<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\UserCollectionController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

// Katalog, register, dan login bisa diakses tanpa token.
Route::apiResource('media', MediaController::class)->only(['index', 'show'])->parameters(['media' => 'media']);

Route::prefix('auth')->group(function () {
    Route::middleware('throttle:10,1')->group(function () {
        Route::post('register', [AuthController::class, 'register']);
        Route::post('login', [AuthController::class, 'login']);
    });

    Route::middleware('auth:api')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
    });
});

Route::middleware('auth:api')->group(function () {
    Route::get('users', [UserController::class, 'index']);
    Route::get('users/{user}', [UserController::class, 'show']);

    Route::prefix('users/{user}/collection')->middleware('own.collection')->group(function () {
        Route::get('/', [UserCollectionController::class, 'index']);
        Route::post('/', [UserCollectionController::class, 'store']);
        Route::delete('{media}', [UserCollectionController::class, 'destroy']);
    });

    Route::middleware('role:creator')->group(function () {
        // Route tulis Modul 4 tetap tersedia dengan pemeriksaan role yang sama.
        Route::apiResource('media', MediaController::class)->only(['store', 'update', 'destroy'])->parameters(['media' => 'media']);
        Route::prefix('creator-studio')->name('creator-studio.')->group(function () {
            Route::apiResource('media', MediaController::class)->parameters(['media' => 'media']);
        });
    });
});
