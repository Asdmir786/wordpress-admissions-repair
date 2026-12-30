<?php
if (PHP_SAPI !== 'cli') exit;
$_SERVER['HTTP_HOST'] = parse_url(getenv('FMCU_PUBLIC') ?: '',PHP_URL_HOST) ?: '127.0.0.1:4631';
if (getenv('FMCU_PUBLIC')) $_SERVER['HTTPS']='on';
$_SERVER['REQUEST_URI'] = '/';
$_SERVER['SERVER_PROTOCOL'] = 'HTTP/1.1';
define('WP_INSTALLING', true);
require getenv('FMCU_WP').'/wp-load.php';
require_once ABSPATH.'wp-admin/includes/upgrade.php';
if (!is_blog_installed()) {
    wp_install('Forman Muslim College University','fmcu_editor','office@example.test',false,'',wp_generate_password(40,true,true));
}
wp_installing(false);
wp_set_current_user(1);
update_option('blogname', 'Forman Muslim College University');
update_option('blog_public','0');
update_option('permalink_structure','/%postname%');
update_option('timezone_string','Asia/Karachi');
switch_theme('fmcu');
function fmcu_seed(string $type, string $slug, string $label, array $metadata, string $body='', string $excerpt=''): int {
    $existing = get_page_by_path($slug, OBJECT, $type);
    $post = ['post_type'=>$type,'post_name'=>$slug,'post_title'=>$label,'post_content'=>$body,'post_excerpt'=>$excerpt,'post_status'=>'publish'];
    if ($existing) $post['ID']=$existing->ID;
    $id = wp_insert_post(wp_slash($post),true);
    if (is_wp_error($id)) throw new RuntimeException($id->get_error_message());
    update_post_meta($id,'_fmcu_record',wp_slash($metadata));
    return $id;
}
$file=__DIR__.'/../shared/content.json';
if (is_file($file)) {
    $pages=json_decode(file_get_contents($file),true,512,JSON_THROW_ON_ERROR);
    $ids=[];
    foreach ($pages as $item) {
        $slug=$item['slug'];
        $ids[$slug] = fmcu_seed('page',$slug,$item['title'],array_diff_key($item,array_flip(['title','body','summary','slug'])),$item['body'],$item['summary']);
    }
    update_option('fmcu_pages',$ids);
    update_option('show_on_front','page');
    update_option('page_on_front',$ids['home']);
    echo count($ids)." academic pages ready.\n";
}
require __DIR__.'/records.php';
flush_rewrite_rules(false);
echo 'Running WordPress '.get_bloginfo('version').' with '.(getenv('FMCU_DB_HOST') ? 'MariaDB/MySQL' : 'SQLite').".\n";

