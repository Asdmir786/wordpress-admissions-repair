<?php
$pages=fmcu_pages();
$slug=is_front_page()?'home':(get_queried_object()->post_name ?? '');
$page=$pages[$slug] ?? ['title'=>'Page not found','summary'=>'Visit the university homepage to continue.','body'=>'','image'=>'','category'=>''];
$after=FMCU_AFTER.'/'.($slug==='home'?'':$slug);
if ($slug==='apply') {
    $value = $_GET['programme'] ?? '';
    $key = is_string($value) ? sanitize_title(wp_unslash($value)) : '';
    $requested = ($pages[$key]['category'] ?? '') === 'Programme' ? $pages[$key]['title'] : '';
    if ($requested !== '') $after .= '?programme='.rawurlencode($requested);
}
$nav=['home'=>'Home','about'=>'About FMCU','college'=>'College','faculties'=>'University','admissions'=>'Admissions','research'=>'Research','campus-life'=>'Campus life','news'=>'News','contact'=>'Contact'];
$section=fn($cat)=>array_filter($pages,fn($p)=>$p['category']===$cat);
$news=$section('News')+$section('Event');
$notices=$section('Notice')+$section('Event');
function fmcu_link($slug,$label=null) {
    global $pages;
    if (!isset($pages[$slug])) return;
    echo '<a href="/'.esc_attr($slug==='home'?'':$slug).'"'.($slug===$GLOBALS['slug']?' aria-current="page"':'').'>'.esc_html($label ?: $pages[$slug]['title']).'</a>';
}
function fmcu_photo($filename,$alt='') {
    $archive = [
        'campus.webp'=>'campus', 'students.webp'=>'students', 'arcade.webp'=>'students',
        'library.webp'=>'library', 'reading-room.webp'=>'library', 'debate.webp'=>'debate', 'courtyard.webp'=>'students',
        'lab.webp'=>'lab', 'robotics.webp'=>'lab', 'cafe.webp'=>'dining',
        'football.webp'=>'sport', 'badminton.webp'=>'sport', 'cholistan.webp'=>'field'
    ];
    if (isset($archive[$filename])) $filename='classic-'.$archive[$filename].'.webp';
    if ($filename) echo '<img src="/media/'.esc_attr(basename($filename)).'" alt="'.esc_attr($alt).'">';
}
function fmcu_listing(array $items) {
    echo '<ul class="listing">';
    foreach($items as $key=>$item) {
        echo '<li>';
        if (!empty($item['date'])) echo '<time>'.esc_html(date('d M Y',strtotime($item['date']))).'</time>';
        fmcu_link($key);
        echo '</li>';
    }
    echo '</ul>';
}
?><!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  @view-transition { navigation: auto; }
  @media (prefers-reduced-motion: reduce) {
    ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important }
  }
</style>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title><?= esc_html($page['title']) ?> | FMCU Lahore</title>
<link rel="icon" type="image/svg+xml" href="/media/crest.svg">
<link rel="stylesheet" href="/style.css">
<script defer src="/site.js?v=4"></script>
</head>
<body>
<a class="skip" href="#main">Skip to main content</a>
<header>
  <div class="utility"><div class="wrap">
    <nav aria-label="University services"><?php foreach (['calendar','library','alumni','directory','staff'] as $key) fmcu_link($key, ['staff'=>'Staff portal','calendar'=>'Academic calendar'][$key]??null);?></nav>
    <div class="comparison" aria-label="Website version"><span aria-current="true">Before</span><a href="<?=esc_url($after)?>">After</a></div>
  </div></div>
  <div class="identity wrap">
    <a class="brand" href="/"><?php fmcu_photo('crest.svg') ?><span>Forman Muslim College University<small>Lahore, Pakistan</small></span></a>
    <a href="/apply" class="action">Apply online</a>
    <button aria-controls="menu" aria-expanded="false" aria-label="Navigation" id="toggle"><svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 5H22M2 12H22M2 19H22"/></svg></button>
  </div>
  <nav aria-label="Main" id="menu"><div class="wrap"><?php foreach ($nav as $key=>$name) fmcu_link($key,$name); ?><div class="smallnav"><?php foreach (['apply','library','directory','alumni','calendar','staff'] as $key) fmcu_link($key); ?></div></div></nav>
</header>
<main id="main" class="wrap">
<?php if ($slug==='home'): ?>
  <section class="banner" aria-label="Around the university">
    <h1 class="sr">Forman Muslim College University</h1>
    <?php foreach ([['classic-quad.webp','Admissions at FMCU','admissions','Admission requirements'],['classic-commons.webp','Student life in Lahore','campus-life','Life on campus'],['classic-stacks.webp','University library','library','Library services'],['classic-sport.webp','Sports and recreation','sports','Practice times'],['classic-debate.webp','Clubs and societies','societies','Student societies']] as $i=>[$image,$headline,$route,$text]): ?>
    <div class="slide" <?=$i?'hidden':''?>>
      <?php fmcu_photo($image) ?>
      <div><h2><?=esc_html($headline)?></h2><?php fmcu_link($route,$text.' ›') ?></div>
    </div>
    <?php endforeach ?>
    <div class="controls"><button aria-label="Previous slide">‹</button><button aria-label="Next slide">›</button></div>
  </section>
  <div class="notice"><b>Notice board</b><div><?php foreach(array_slice($notices+['admissions'=>$pages['admissions']],0,3,true) as $key=>$note) fmcu_link($key);?></div></div>
  <div class="columns">
    <section><h2>University news</h2>
      <?php foreach (array_slice($news,0,2,true) as $key=>$item): ?>
        <div class="story"><?php fmcu_photo($item['image']?:'campus.webp')?><div><h3><?php fmcu_link($key)?></h3><p><?=esc_html($item['summary'])?></p></div></div>
      <?php endforeach ?>
      <?php fmcu_link('news','All university news ›')?>
    </section>
    <section><h2>Notices &amp; events</h2><?php fmcu_listing(array_slice($notices,0,4,true)); ?></section>
    <section><h2>Quick links</h2><ul class="quick"><?php foreach(['college','programmes','fees','scholarships','apply','calendar','student-services'] as $key): ?><li><?php fmcu_link($key) ?></li><?php endforeach ?></ul></section>
  </div>
  <div class="columns directory">
    <section><h2>College and university</h2><p>After Matric, choose a two-year intermediate course. After Intermediate or A levels, explore our four-year undergraduate degrees.</p>
      <?php fmcu_listing($section('Intermediate')) ?>
      <a class="action" href="/programmes">University degrees</a>
    </section>
    <section><h2>Student life</h2><?php fmcu_listing(array_intersect_key($pages,array_flip(['sports','societies','debating','robotics','badminton','fieldwork','dining']))) ?></section>
    <section><h2>Visiting FMCU</h2><ul class="quick"><?php foreach(['library','borrowing','collections','residences','transport','contact'] as $key): ?><li><?php fmcu_link($key) ?></li><?php endforeach ?></ul></section>
  </div>
<?php else: ?>
  <div class="crumb"><?php fmcu_link('home','Home') ?> <span>/</span> <?=esc_html($page['title'])?></div>
  <div class="inside">
    <aside><h2>At FMCU</h2><ul class="quick"><?php foreach(['college','faculties','programmes','admissions','fees','scholarships','apply','calendar','campus-life','library','sports','societies','student-services','staff'] as $key): ?><li><?php fmcu_link($key)?></li><?php endforeach?></ul></aside>
    <article><h1><?=esc_html($page['title'])?></h1>
      <?php if ($slug==='apply' || $slug==='staff') {require __DIR__.'/'.$slug.'.php';} else { ?>
      <p class="lead"><?=esc_html($page['summary'])?></p>
      <?php fmcu_photo($page['image']); foreach(explode("\n\n",$page['body']) as $paragraph) echo '<p>'.nl2br(esc_html($paragraph)).'</p>';
        if ($slug==='about') fmcu_listing(array_intersect_key($pages,array_flip(['leadership','directory','alumni'])));
        if (in_array($slug,['campus-life','societies','sports','student-services'],true)) fmcu_listing(array_diff_key($section('Campus')+['fieldwork'=>$pages['fieldwork']],[$slug=>true]));
        if ($slug==='college') fmcu_listing($section('Intermediate'));
        if ($page['category']==='Intermediate') fmcu_link('college','College registration and other subjects');
        if ($slug==='research') fmcu_listing(array_intersect_key($pages,array_flip(['clean-air','fieldwork','archive','robotics'])));
        if ($slug==='library') {
            fmcu_listing(array_intersect_key($pages,array_flip(['borrowing','collections'])));
            echo '<h2>Selected reading list</h2><ul class="listing">';
            foreach($page['shelves'] as [$book,$author,$code,$shelf]) echo '<li><b>'.esc_html($book).'</b> · '.esc_html($author).'<br>'.esc_html($code.' / '.$shelf).'</li>';
            echo '</ul>';
        }
        if(in_array($slug,['faculties','programmes','admissions'],true)) fmcu_listing($section('Programme'));
        if(in_array($slug,['news','calendar','student-services'],true)) fmcu_listing($notices+$news);
        if($page['category']==='Programme'||$slug==='admissions') echo '<a class="action" href="/apply?programme='.rawurlencode($slug).'">Apply online</a>'; ?>
      <?php } ?>
    </article>
  </div>
<?php endif ?>
</main>
<footer><div class="wrap"><p>Forman Muslim College University &nbsp; · &nbsp; Lahore, Pakistan</p><nav aria-label="Footer"><?php foreach(['directory','contact','calendar','library','student-services','staff'] as $key) fmcu_link($key); ?></nav></div></footer>
</body>
</html>
