<?php

use Illuminate\Support\Facades\Route;


Route::get('/', function () {
    return view('welcome');
});

// A simple status endpoint for the web
Route::get('/status', function () {
    return response()->json([
        'status' => 'active',
        'project' => 'Eye-Glass Backend API',
        'time' => now()
    ]);
});
