# Run from PowerShell 7 on Windows x64. Build the client from the parent directory first.
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
Push-Location (Join-Path $PSScriptRoot '..')
try {
    if (!(Test-Path '../shared/export.json')) {throw 'Export the WordPress site first.'}
    if (!(Test-Path 'public/build/manifest.json')) {throw 'Build the university frontend first.'}
    ./scripts/database.ps1
    if (!(Test-Path 'vendor/autoload.php')) {composer install --no-interaction --prefer-dist}
    php artisan migrate --force
    php artisan fmcu:import
    Set-Location public
    php -d zend_extension=opcache -d opcache.enable_cli=1 -d opcache.revalidate_freq=0 -S 127.0.0.1:4630 ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php
} finally {
    Pop-Location
}
