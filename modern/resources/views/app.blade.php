<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
{{-- Cross-document opt-in must be available before the destination's first paint. --}}
<style>
    @view-transition { navigation: auto; }
    @media (prefers-reduced-motion: reduce) {
        ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important }
    }
</style>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="csrf-token" content="{{ csrf_token() }}">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#083f36">
<link rel="icon" href="/media/crest.svg">
@if(request()->is('/'))<link rel="preload" href="/media/day-arrival.webp" as="image" fetchpriority="high">@endif
<title>Forman Muslim College University · Lahore</title>
@if(request()->header('Sec-Fetch-Site') === 'same-origin')
    @php(app(\Illuminate\Foundation\Vite::class)->useScriptTagAttributes(['blocking' => 'render']))
@endif
@vite('ui/main.tsx')
@inertiaHead
</head>
<body>
@if(request()->is('/'))
{{-- Paint the crest while the first frame loads, even before the app bundle arrives. --}}
<style>
    #campus-opening { display:none }
    @media (prefers-reduced-motion: no-preference) {
        #campus-opening.open {
            position:fixed; inset:0; z-index:1100; pointer-events:none;
            display:grid; place-content:center; justify-items:center; gap:24px;
            background:#032f26; color:#f6ca72;
            animation:opening-timeout .15s 3s forwards;
        }
        #campus-opening.open.ready { animation:open-gates .66s .04s cubic-bezier(.65,0,.18,1) forwards }
        #campus-opening img { animation:seal .65s ease-out both }
        #campus-opening::after {
            content:""; width:132px; height:2px; background:currentColor;
            animation:rule .8s ease-in-out infinite alternate;
        }
        @keyframes seal { from {opacity:.2;transform:translateY(10px) scale(.88)} }
        @keyframes rule { from {transform:scaleX(.08);opacity:.3} }
        @keyframes opening-timeout { to { opacity:0;visibility:hidden } }
        @keyframes open-gates {
            from {clip-path:inset(0)}
            to {clip-path:inset(0 0 100%);visibility:hidden}
        }
    }
</style>
<div id="campus-opening" aria-hidden="true">
    <img src="/media/crest.svg" width="100" height="108" alt="">
</div>
<script>
    const entry = performance.getEntriesByType('navigation')[0];
    if (!location.hash && entry?.type !== 'back_forward' &&
        (entry?.type === 'reload' || !document.referrer.startsWith(location.origin + '/'))) {
        document.getElementById('campus-opening').className = 'open';
    }
</script>
@endif
@inertia
</body></html>
