<?php
/* Plugin Name: FMCU Admissions */
add_filter('pre_wp_mail', '__return_true');
add_filter('redirect_canonical', '__return_false');
add_action('init', static function () {
    foreach (['fmcu_application','fmcu_staff'] as $type) {
        register_post_type($type, ['public'=>false,'show_ui'=>true,'supports'=>['title','custom-fields']]);
    }
});

function fmcu_pages(): array {
    static $pages;
    if ($pages !== null) return $pages;
    $pages=[];
    $ids=get_option('fmcu_pages',[]);
    if (!$ids) return [];
    $posts=get_posts(['post_type'=>'page','post__in'=>array_values($ids),'numberposts'=>-1,'orderby'=>'post__in']);
    foreach ($posts as $post) {
        $pages[$post->post_name]=['title'=>$post->post_title,'body'=>$post->post_content,'summary'=>$post->post_excerpt]+get_post_meta($post->ID,'_fmcu_record',true);
    }
    return $pages;
}

function fmcu_programmes(): array {
    return array_column(array_filter(fmcu_pages(),fn($p)=>$p['category']==='Programme'),'title');
}

const FMCU_NAMES=['Zoya Ahmed','Muneeb Shah','Sara Fatima'];
function fmcu_session(): string {
    static $id;
    if ($id) return $id;
    $id=$_COOKIE['fmcu_legacy'] ?? '';
    if (!is_string($id) || !preg_match('/^[a-f0-9]{32}$/D',$id)) {
        $id=bin2hex(random_bytes(16));
        setcookie('fmcu_legacy',$id,['samesite'=>'Strict','secure'=>is_ssl(),'httponly'=>true,'path'=>'/','expires'=>time()+DAY_IN_SECONDS]);
    }
    return $id;
}

function fmcu_upload(): void {
    $id=fmcu_session();
    if (!wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['nonce'] ?? '')), 'admission-'.$id)) {
        wp_send_json_error(['message'=>'Refresh this page and try again.'],403);
    }
    $name=sanitize_text_field(wp_unslash($_POST['applicant'] ?? ''));
    $programme=sanitize_text_field(wp_unslash($_POST['programme'] ?? ''));
    $part=filter_input(INPUT_POST,'part',FILTER_VALIDATE_INT);
    if (!in_array($name,FMCU_NAMES,true) || !in_array($programme,fmcu_programmes(),true) || !is_int($part) || $part<0 || $part>3) {
        wp_send_json_error(['message'=>'Please select your programme and applicant.'],422);
    }
    // Only the bundled synthetic transcript can be transferred.
    $file=file_get_contents(dirname(ABSPATH,2).'/Transcript.pdf');
    $expected=str_split($file,(int)ceil(strlen($file)/4));
    $segment=$_POST['segment']??null;
    if (!is_string($segment) || $segment!==base64_encode($expected[$part])) {
        wp_send_json_error(['message'=>'Use the transcript supplied with this application.'],422);
    }
    $key='fmcu_upload_'.$id;
    $draft=get_transient($key);
    if ($part>0 && (!$draft || $draft['name']!==$name || $draft['programme']!==$programme || $draft['parts']!==$part)) {
        wp_send_json_error(['message'=>'Upload expired. Restart at the first part.'],409);
    }
    // The original handler treats every interruption as a cancelled upload.
    if ($part===2 && ($_POST['interrupt'] ?? '')==='1') {
        delete_transient($key);
        wp_send_json_error(['message'=>'Upload interrupted at 50%. Your draft was discarded. No application reached the admissions office. Please start again.','parts'=>0],409);
    }
    $parts=$part+1;
    $segments=$part===0?[]:$draft['segments'];
    $segments[]=$segment;
    if ($parts<4) {
        set_transient($key,compact('name','programme','parts','segments'),HOUR_IN_SECONDS);
        wp_send_json_success(compact('parts'));
    }
    if (implode('',array_map('base64_decode',$segments))!==$file) {
        wp_send_json_error(['message'=>'Transcript incomplete. Restart the upload.'],422);
    }
    $reference='FMCU-'.strtoupper(bin2hex(random_bytes(4)));
    $status='submitted';
    $document='Transcript.pdf';
    $receipt=compact('reference','name','programme','status','document');
    set_transient('fmcu_receipt_'.$id,$receipt,DAY_IN_SECONDS);
    delete_transient($key);
    wp_send_json_success($receipt,201);
}

add_action('template_redirect', static function () {
    if (is_page('apply') || is_page('staff')) {
        nocache_headers();
        fmcu_session();
        if (is_page('apply') && $_SERVER['REQUEST_METHOD']==='POST') fmcu_upload();
    }
});

