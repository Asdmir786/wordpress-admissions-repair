<?php
$requested=$pages[sanitize_title(wp_unslash($_GET['programme']??''))]['title']??'BS Computer Science';
$programmes=fmcu_programmes();
?>
<p>Choose a programme and attach the prepared transcript. Keep the page open until you receive an application number.</p>
<form action="/apply" method="post" id="application">
  <?php wp_nonce_field('admission-'.fmcu_session(),'nonce',false); ?>
  <fieldset disabled>
    <legend>Undergraduate application</legend>
    <label>Applicant
      <select name="applicant"><?php foreach(FMCU_NAMES as $name):?><option><?=esc_html($name)?></option><?php endforeach?></select>
    </label>
    <label>First choice
      <select name="programme"><?php foreach($programmes as $programme): ?><option <?php selected($programme,$requested)?>><?=esc_html($programme)?></option><?php endforeach?></select>
    </label>
    <div class="document"><strong><a href="/Transcript.pdf" target="_blank" rel="noopener">Transcript.pdf</a></strong><small>Practice document supplied. No personal files are required.</small></div>
    <progress aria-label="Transcript upload" max="4" value="0"></progress>
    <div class="actions"><button class="action" type="submit">Submit application</button><button type="submit" class="test" value="1">Test an interruption</button></div>
  </fieldset>
</form>
<p role="status" id="result" tabindex="-1" hidden></p>
<p><a href="/staff">Check admissions register</a> &nbsp; · &nbsp; <a href="<?=esc_url(FMCU_AFTER.'/apply')?>">Try the updated form</a></p>

