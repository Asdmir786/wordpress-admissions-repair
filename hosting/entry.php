<?php
// The only public Apache script. Only the Vercel function can supply the key.
$key = getenv('FMCU_ORIGIN_KEY');
if (!$key || !hash_equals($key, $_SERVER['HTTP_X_CAMPUS_KEY'] ?? '')) {
    http_response_code(403);
    exit;
}
$path = $_SERVER['HTTP_X_CAMPUS_ROUTE'] ?? '';
if (!preg_match('~^/(?:[a-z0-9-]*|api/[a-zA-Z0-9/-]+|before(?:/[a-z0-9-]+)?)$~D', $path)) {
    http_response_code(404);
    exit;
}
$classic = $path === '/before' || str_starts_with($path, '/before/');
if ($classic) $path = substr($path, 7) ?: '/';
$_SERVER['HTTPS']='on';
$_SERVER['HTTP_HOST']=$_SERVER['SERVER_NAME']=parse_url(getenv('FMCU_PUBLIC'),PHP_URL_HOST);
$_SERVER['SERVER_PORT']='443';
$_SERVER['REQUEST_URI']=$path.(!empty($_SERVER['QUERY_STRING']) ? '?'.$_SERVER['QUERY_STRING'] : '');
if ($classic) {
    // Mount WordPress at /before while keeping the reviewed shared assets at root.
    ob_start(static fn($html)=>preg_replace('~(href|action)="/(?=[a-z0-9-]*(?:[?"]))~','$1="/before/',$html));
    require '/srv/campus/legacy/wp/index.php';
} else {
    require '/srv/campus/modern/public/index.php';
}
