<?php

use App\Http\Controllers\Api\BrandController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\AdminController;
use Illuminate\Support\Facades\Route;

Route::prefix('admin')->group(function () {
    Route::get('/', [AdminController::class, 'dashboard']);
    Route::get('/dashboard', [AdminController::class, 'dashboard']);

    Route::get('/brands', [BrandController::class, 'index']);
    Route::get('/brands/slug/{slug}', [BrandController::class, 'showBySlug']);
    Route::get('/brands/{identifier}', [BrandController::class, 'show']);
    Route::post('/brands', [BrandController::class, 'store']);
    Route::match(['put', 'patch'], '/brands/{identifier}', [BrandController::class, 'update']);
    Route::delete('/brands/{identifier}', [BrandController::class, 'destroy']);

    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/categories/slug/{slug}', [CategoryController::class, 'showBySlug']);
    Route::get('/categories/{identifier}', [CategoryController::class, 'show']);
    Route::post('/categories', [CategoryController::class, 'store']);
    Route::match(['put', 'patch'], '/categories/{identifier}', [CategoryController::class, 'update']);
    Route::delete('/categories/{identifier}', [CategoryController::class, 'destroy']);

    Route::get('/products', [ProductController::class, 'index']);
    Route::get('/products/slug/{slug}', [ProductController::class, 'showBySlug']);
    Route::get('/products/{identifier}', [ProductController::class, 'show']);
    Route::post('/products', [ProductController::class, 'store']);
    Route::match(['put', 'patch'], '/products/{identifier}', [ProductController::class, 'update']);
    Route::delete('/products/{identifier}', [ProductController::class, 'destroy']);
});

Route::get('/brands', [BrandController::class, 'index']);
Route::get('/brands/slug/{slug}', [BrandController::class, 'showBySlug']);
Route::get('/brands/{identifier}', [BrandController::class, 'show']);
Route::post('/brands', [BrandController::class, 'store']);
Route::match(['put', 'patch'], '/brands/{identifier}', [BrandController::class, 'update']);
Route::delete('/brands/{identifier}', [BrandController::class, 'destroy']);

Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/slug/{slug}', [CategoryController::class, 'showBySlug']);
Route::get('/categories/{identifier}', [CategoryController::class, 'show']);
Route::post('/categories', [CategoryController::class, 'store']);
Route::match(['put', 'patch'], '/categories/{identifier}', [CategoryController::class, 'update']);
Route::delete('/categories/{identifier}', [CategoryController::class, 'destroy']);

Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/slug/{slug}', [ProductController::class, 'showBySlug']);
Route::get('/products/{identifier}', [ProductController::class, 'show']);
Route::post('/products', [ProductController::class, 'store']);
Route::match(['put', 'patch'], '/products/{identifier}', [ProductController::class, 'update']);
Route::delete('/products/{identifier}', [ProductController::class, 'destroy']);
