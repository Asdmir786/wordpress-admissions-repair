'use strict';
const switcher=document.querySelector('.comparison a');
switcher.addEventListener('click',event=>{
  if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
      (switcher.origin === location.origin && 'onpagereveal' in window && 'CSSViewTransitionRule' in window) ||
      matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate) return;
  event.preventDefault();
  if (document.querySelector('.page-turn')) return;
  const curtain=document.createElement('div');
  curtain.className='page-turn';
  curtain.setAttribute('aria-hidden','true');
  curtain.append(document.querySelector('.brand img').cloneNode());
  document.body.append(curtain);
  const animation=curtain.animate([{clipPath:'inset(0 0 0 100%)'},{clipPath:'inset(0 0 0 0)'}],
    {duration:380,easing:'cubic-bezier(.63,.03,.22,1)'});
  const restore=()=>curtain.remove();
  window.addEventListener('pageshow',restore,{once:true});
  animation.onfinish=()=>{
    window.location.assign(switcher.href);
    setTimeout(restore,3000);
  };
});
const menuToggle = document.querySelector('#toggle');
const menu = document.querySelector('#menu');
function setMenu(open) {
  menuToggle.setAttribute('aria-expanded',String(open));
  menu.classList.toggle('open',open);
}
menuToggle.addEventListener('click',()=>setMenu(!menu.classList.contains('open')));
document.addEventListener('keydown', e=>{
  if (e.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    menuToggle.focus();
  }
});
const slides = [...document.querySelectorAll('.slide')];
let current = 0;
document.querySelectorAll('.controls button').forEach((button,index)=>{
  button.addEventListener('click',()=>{
    slides[current].hidden=true;
    current=(current+(index ? 1 : -1)+slides.length)%slides.length;
    slides[current].hidden=false;
  });
});
document.querySelector('#search')?.addEventListener('input',event=>{
  const value=event.target.value.trim().toLowerCase();
  for (const row of document.querySelectorAll('tbody tr')) row.hidden=!row.textContent.toLowerCase().includes(value);
  document.querySelector('#empty').hidden=Boolean(document.querySelector('tbody tr:not([hidden])'));
});
const form=document.querySelector('#application');
if (form) {
  const choice = form.elements.namedItem('programme');
  const syncChoice = () => {
    const destination = new URL(switcher.href);
    destination.searchParams.set('programme', choice.value);
    switcher.href = destination.href;
    document.querySelector('[data-updated]').href = destination.href;
  };
  choice.addEventListener('change', syncChoice);
  window.addEventListener('pageshow', event => { if (event.persisted) syncChoice(); });
}
form?.addEventListener('submit',async event=>{
  event.preventDefault();
  const result=document.querySelector('#result');
  const fields=new URLSearchParams(new FormData(form));
  const progress=form.querySelector('progress');
  const group=form.querySelector('fieldset');
  fields.set('interrupt',event.submitter?.value||'0');
  group.disabled=true;
  result.hidden=false;
  result.className='';
  result.textContent='Uploading Transcript.pdf…';
  progress.value=0;
  try {
    const file=await fetch('/Transcript.pdf');
    if (!file.ok) throw new Error('Transcript unavailable. Please reload this page.');
    const bytes=new Uint8Array(await file.arrayBuffer());
    const size=Math.ceil(bytes.length/4);
    for(let part=0;part<4;part++){
      fields.set('part',String(part));
      const chunk=bytes.slice(part*size,(part+1)*size);
      fields.set('segment',btoa(String.fromCharCode(...chunk)));
      const response=await fetch(form.action,{method:'POST',body:fields});
      if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('Upload unavailable. Check your connection and try again.');
      const {success,data}=await response.json();
      if (!success) throw new Error(data.message);
      progress.value=part+1;
      if(data.reference){
        result.className='success';
        result.textContent='Application received. Reference '+data.reference+'.';
        break;
      }
      result.textContent='Uploading Transcript.pdf · '+progress.value*25+'%';
      await new Promise(resolve=>setTimeout(resolve,240));
    }
  } catch(error){
    group.disabled=false;
    progress.value=0;
    result.className='error';
    result.textContent=error.message || 'Please check your connection and start again.';
  }
  result.focus();
});
// Wait for the chunk handler before allowing a native form submission.
if (form) form.querySelector('fieldset').disabled=false;
