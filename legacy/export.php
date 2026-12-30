<?php
if (PHP_SAPI !== 'cli') exit;
$_SERVER['HTTP_HOST']='127.0.0.1:4631';
$_SERVER['REQUEST_URI']='/';
require getenv('FMCU_WP').'/wp-load.php';
$result=['pages'=>[],'applications'=>[],'staff'=>[]];
foreach (get_option('fmcu_pages',[]) as $slug=>$id) {
    $post=get_post($id);
    if (!$post || $post->post_status!=='publish' || $post->post_name!==$slug) throw new RuntimeException('Missing WordPress page '.$slug);
    $result['pages'][]=['slug'=>$post->post_name,'title'=>$post->post_title,'summary'=>$post->post_excerpt,'body'=>$post->post_content]+get_post_meta($id,'_fmcu_record',true);
}
foreach (['fmcu_application'=>'applications','fmcu_staff'=>'staff'] as $type=>$key) {
    foreach (get_posts(['post_type'=>$type,'numberposts'=>-1,'orderby'=>'ID','order'=>'ASC']) as $row) {
        $result[$key][]=get_post_meta($row->ID,'_fmcu_record',true);
    }
}
if (!$result['pages']) throw new RuntimeException('No academic pages seeded.');
$path=__DIR__.'/../shared/export.json';
file_put_contents($path.'.tmp',json_encode($result, JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR)."\n");
rename($path.'.tmp',$path);
echo "Exported ".json_encode(array_map('count',$result))."\n";

