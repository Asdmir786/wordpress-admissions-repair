<?php
// The import set is separate from each visitor's admissions exercise.
$records = [
    ['Minahil Saeed','BS Psychology','review'],
    ['Taha Ali','BS Computer Science','accepted'],
    ['Sana Munir','BS English','submitted'],
    ['Zain Hassan','BS Physics','review'],
    ['Amna Zafar','BS Environmental Science','accepted'],
    ['Haris Khan','BBA','submitted'],
    ['Nida Saleem','BS Mathematics','submitted'],
    ['Areeb Imran','BS Economics','review'],
    ['Mahnoor Akhtar','BBA','submitted'],
    ['Arham Asif','BS Computer Science','accepted'],
    ['Zainab Iqbal','BS English','review'],
    ['Hira Aftab','BS Psychology','submitted'],
];
foreach ($records as $i=>[$name,$programme,$status]) {
    $reference = sprintf('FMCU-2026-%04d',1201+$i);
    $document = 'Transcript.pdf';
    fmcu_seed('fmcu_application',strtolower($reference),$reference,compact('reference','name','programme','status','document'));
}
foreach ([['Nadia Farooq','Officer'],['Salman Mirza','Reviewer']] as [$name,$role]) {
    fmcu_seed('fmcu_staff',sanitize_title($name),$name,compact('name','role'));
}
