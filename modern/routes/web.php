<?php

use App\Http\Controllers\AdmissionsController;
use App\Services\UniversityImport;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Middleware;

Route::prefix('api')->controller(AdmissionsController::class)->group(function () {
    Route::get('draft', 'draft');
    Route::get('draft/transcript', 'transcript');
    Route::post('draft', 'save')->block();
    Route::post('draft/chunk', 'chunk')->block();
    Route::post('draft/submit', 'submit')->block();
    Route::post('draft/reset', 'reset')->block();
    Route::get('applications', 'applications');
    Route::post('applications/{reference}', 'review')->block();
    Route::get('applications/{reference}/document', 'document');
});

Route::get('/{slug?}', function (string $slug = 'home') {
    $pages = UniversityImport::rows('pages');
    abort_unless($pages->has($slug) || in_array($slug, ['apply', 'staff', 'migration'], true), 404);

    return Inertia::render('University', [
        'slug' => $slug,
        'pages' => $pages->values(),
        'report' => UniversityImport::rows('report')->get('current'),
    ]);
})->middleware(Middleware::class);
