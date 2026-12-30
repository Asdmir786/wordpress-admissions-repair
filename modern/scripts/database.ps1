param([string]$Bin)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
Set-Location (Join-Path $PSScriptRoot '..')
$root = Join-Path (Get-Location).Path '.fmcu'
$data = Join-Path $root 'postgres'
if (!$Bin) {
    $Bin = Join-Path $root 'package/native/bin'
    if (!(Test-Path "$Bin/initdb.exe")) {
        New-Item -ItemType Directory -Force $root | Out-Null
        $package = Join-Path $root 'pg.tgz'
        $uri = 'https://registry.npmjs.org/@embedded-postgres/windows-x64/-/windows-x64-17.12.0-beta.19.tgz'
        Invoke-WebRequest -Uri $uri -OutFile $package
        $expected = '7ABB702ED3B9B82FE2807E48938F53638EE61F91F9F79454895C28B9205B956A'
        if ((Get-FileHash $package -Algorithm SHA256).Hash -ne $expected) { throw 'PostgreSQL package digest mismatch' }
        tar -xf $package -C $root
    }
}
if (!(Test-Path "$data/PG_VERSION")) {
    if (Test-Path '.env') { throw 'Refusing to replace an existing .env' }
    New-Item -ItemType Directory -Force $root | Out-Null
    $pass = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
    $pass | Set-Content -Path "$root/pass" -Encoding ascii
    try {
        & "$Bin/initdb.exe" -D "$data" -U fmcu -E UTF8 --locale=C --auth=scram-sha-256 "--pwfile=$root/pass"
    } finally { Remove-Item -LiteralPath "$root/pass" }
    $key = php -r 'echo base64_encode(random_bytes(32));'
    @"
APP_NAME=FMCU
APP_KEY=base64:$key
APP_ENV=local
APP_DEBUG=false
APP_URL=http://127.0.0.1:4630
LOG_CHANNEL=single
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=54631
DB_DATABASE=postgres
DB_USERNAME=fmcu
DB_PASSWORD=$pass
SESSION_DRIVER=file
SESSION_COOKIE=fmcu_campus
CACHE_STORE=file
QUEUE_CONNECTION=sync
MAIL_MAILER=array
"@ | Set-Content .env -Encoding utf8
}
if (!(Test-Path "$data/postmaster.pid")) {
    & "$Bin/pg_ctl.exe" -D "$data" -l "$root/server.log" -o "-p 54631 -h 127.0.0.1" -w start
}
