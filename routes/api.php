<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\DomainConfigController;
use App\Http\Controllers\DomainWhoisController;


Route::prefix('domain')->group(function () {
    Route::get('/config', [DomainConfigController::class, 'index']);

    Route::post('/check', [DomainWhoisController::class, 'check']);
});
