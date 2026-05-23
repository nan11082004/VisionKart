<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\ProductController;
use App\Http\Controllers\Api\V1\OrderController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\BrandController;
use App\Http\Controllers\Api\V1\WishlistController;
use App\Http\Controllers\Api\V1\ReviewController;
use App\Http\Controllers\Api\V1\ContactController;
use App\Http\Controllers\Api\V1\ShippingAddressController;
use App\Http\Controllers\Api\V1\WaitlistController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Api\V1\UserController;

/*
|--------------------------------------------------------------------------
| API Routes — VisionKart v1
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {

    // Public Routes
    Route::prefix('auth')->group(function () {
        Route::post('register', [AuthController::class, 'register']);
        Route::post('login', [AuthController::class, 'login']);
    });

    // Products (Public)
    Route::prefix('products')->group(function () {
        Route::get('/', [ProductController::class, 'index']);
        Route::get('featured', [ProductController::class, 'featured']);
        Route::get('search', [ProductController::class, 'search']);
        Route::get('{slug}', [ProductController::class, 'show']);
    });

    // Categories (Public)
    Route::get('categories', [CategoryController::class, 'index']);

    // Brands (Public)
    Route::get('brands', [BrandController::class, 'index']);

    // Contact form (Public — no auth required)
    Route::post('contact', [ContactController::class, 'store']);

    // Order placement (Public — guests can place orders)
    Route::post('orders', [OrderController::class, 'store']);

    // Waitlist / Newsletter (Public)
    Route::get('waitlist',  [WaitlistController::class, 'index']);
    Route::post('waitlist', [WaitlistController::class, 'store']);

    // Protected Routes (Require Authentication)
    Route::middleware('auth:sanctum')->group(function () {

        // Auth
        Route::prefix('auth')->group(function () {
            Route::post('logout', [AuthController::class, 'logout']);
        });

        // Users & Profile
        Route::prefix('users')->group(function () {
            Route::get('/', [UserController::class, 'index']);
            Route::get('me', [UserController::class, 'show']);
            Route::put('me', [UserController::class, 'update']);
            Route::delete('me', [UserController::class, 'destroy']);
        });

        // Orders
        Route::prefix('orders')->group(function () {
            Route::get('/', [OrderController::class, 'index']);
            Route::get('{orderNumber}', [OrderController::class, 'show']);
        });

        // Wishlist
        Route::prefix('wishlist')->group(function () {
            Route::get('/', [WishlistController::class, 'index']);
            Route::post('{productId}', [WishlistController::class, 'store']);
            Route::delete('{productId}', [WishlistController::class, 'destroy']);
        });

        // Reviews
        Route::post('reviews', [ReviewController::class, 'store']);

        // Shipping Addresses
        Route::prefix('addresses')->group(function () {
            Route::get('/',          [ShippingAddressController::class, 'index']);
            Route::post('/',         [ShippingAddressController::class, 'store']);
            Route::put('{id}',       [ShippingAddressController::class, 'update']);
            Route::delete('{id}',    [ShippingAddressController::class, 'destroy']);
        });
    });
});
