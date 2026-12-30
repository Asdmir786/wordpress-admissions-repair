<?php

use App\Services\UniversityImport;
use Illuminate\Support\Facades\Artisan;

Artisan::command('fmcu:import', function () {
    $this->line(json_encode((new UniversityImport)->run(), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
})->purpose('Import and verify the university WordPress export');
