<?php
if (($_SERVER['HTTP_HOST'] ?? '') !== '127.0.0.1:4631') {
    http_response_code(400);
    exit;
}
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
$path = parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);
if ($path==='/Transcript.pdf') {
    header('Content-Type: application/pdf');
    readfile(__DIR__.'/Transcript.pdf');
    exit;
}
if (preg_match('~^/media/([a-z0-9_.-]+)\.(webp|svg|jpg|png|woff2)$~D',$path,$m)) {
    $file = __DIR__.'/../shared'.$path;
    if (!is_file($file)) {http_response_code(404);exit;}
    header('Cache-Control: public, max-age=60');
    header('Content-Type: '.['webp'=>'image/webp','svg'=>'image/svg+xml','jpg'=>'image/jpeg','png'=>'image/png','woff2'=>'font/woff2'][$m[2]]);
    readfile($file);
    exit;
}
if (in_array($path,['/style.css','/site.js'],true)) {
    header('Content-Type: '.($path === '/style.css' ? 'text/css' : 'text/javascript').'; charset=utf-8');
    readfile(__DIR__.'/theme'.$path);
    exit;
}
if (!preg_match('~^/(?:[a-z0-9-]+/?)?$~D',$path)) {
    http_response_code(404);
    exit;
}
require getenv('FMCU_WP').'/index.php';

