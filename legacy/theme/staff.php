<?php
$rows=array_map(fn($post)=>get_post_meta($post->ID,'_fmcu_record',true),get_posts(['post_type'=>'fmcu_application','numberposts'=>-1]));
$latest=get_transient('fmcu_receipt_'.fmcu_session());
if ($latest) array_unshift($rows,$latest);
?>
<p>Undergraduate admissions register &nbsp; · &nbsp; <?=count($rows)?> applications</p>
<?php if ($latest): ?><p class="success">Latest receipt &nbsp; <?=esc_html($latest['reference'])?></p><?php endif ?>
<label>Search the register <input type="search" id="search" placeholder="Reference, name or programme"></label>
<div class="scroll" role="region" aria-label="Applications" tabindex="0"><table>
  <thead><tr><th>Reference</th><th>Applicant</th><th>Programme</th><th>Status</th></tr></thead>
  <tbody><?php foreach($rows as $row): ?><tr>
    <td><?=esc_html($row['reference'])?></td><td><?=esc_html($row['name'])?></td>
    <td><?=esc_html($row['programme'])?></td><td><?=esc_html(ucfirst($row['status']))?></td>
  </tr><?php endforeach?></tbody>
</table></div>
<p id="empty" hidden>No applications match your search.</p>

