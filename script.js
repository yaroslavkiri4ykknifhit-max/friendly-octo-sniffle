(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const menu=$('#menu'),burger=$('.burger');
  function setMenu(open){menu.classList.toggle('open',open);burger.setAttribute('aria-expanded',String(open));burger.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');}
  burger.addEventListener('click',()=>setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);burger.focus();}});
  const progress=$('#progress');let ticking=false;
  function updateProgress(){const max=document.documentElement.scrollHeight-innerHeight;progress.style.transform=`scaleX(${max>0?Math.min(1,scrollY/max):0})`;ticking=false;}
  addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(updateProgress);ticking=true;}},{passive:true});addEventListener('resize',updateProgress);updateProgress();
  document.querySelectorAll('[data-service]').forEach(a=>a.addEventListener('click',()=>{try{sessionStorage.setItem('baryas-service',a.dataset.service);}catch{}}));
  const form=$('#request-form'),result=$('#request-result');let brief='';
  if(form){
    const place=$('#f-place'),output=$('#brief-output'),status=$('#result-status');
    let service='';try{service=sessionStorage.getItem('baryas-service')||'';sessionStorage.removeItem('baryas-service');}catch{}
    if(service&&form.elements.comment.value==='')form.elements.comment.value='Интересует: '+service+'.';
    place.addEventListener('input',()=>place.setCustomValidity(''));
    form.addEventListener('submit',e=>{
      e.preventDefault();const d=new FormData(form);const location=d.get('place').trim();
      if(!location){place.setCustomValidity('Укажите населённый пункт.');place.reportValidity();return;}
      place.setCustomValidity('');
      brief=['Андрей, здравствуйте! Нужен расчёт работ по канализации.','',`Участок: ${location}`,`Проживание: ${d.get('living')}`,`Количество человек: ${d.get('people')}`,`Грунтовые воды: ${d.get('water')}`,`Сроки: ${d.get('timing')}`,d.get('comment').trim()?`Дополнительно: ${d.get('comment').trim()}`:'','','Подскажите, какие ещё данные нужны, что войдёт в стоимость и когда можно обсудить выезд?'].filter((s,i,a)=>s||a[i-1]!=='').join('\n');
      output.value=brief;result.hidden=false;status.textContent='';$('#copy-request').textContent='Скопировать';$('#result-title').focus({preventScroll:true});result.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'});
    });
    $('#copy-request').addEventListener('click',async()=>{try{output.focus({preventScroll:true});output.select();let copied=false;try{copied=document.execCommand('copy');}catch{}if(!copied){await Promise.race([navigator.clipboard.writeText(brief),new Promise((_,reject)=>setTimeout(()=>reject(new Error('clipboard timeout')),1500))]);}status.textContent='Текст скопирован. Отправьте его Андрею в вашей переписке.';$('#copy-request').textContent='Скопировано';}catch{output.focus();output.select();status.textContent='Текст выделен. Скопируйте его через меню устройства или скачайте файл.';}});
    $('#download-request').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob(['\uFEFF'+brief],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='zapros-kanalizaciya.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Файл подготовлен к скачиванию.';});
    if('IntersectionObserver' in window)new IntersectionObserver(es=>$('.callbar').classList.toggle('hide',es[0].isIntersecting)).observe($('#zayavka'));
  }
  const c=window.SITE_CONTACT||{};function https(v){try{const u=new URL(v);return u.protocol==='https:'?u.href:'';}catch{return '';}}
  const url=https(c.messengerUrl)||https(c.kufarUrl)||(/^\+375\d{9}$/.test(c.phone)?'tel:'+c.phone:'');
  if(url){document.querySelectorAll('[data-contact]').forEach(a=>{a.href=url;a.hidden=false;if(url.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer';}});if($('#contact-note'))$('#contact-note').textContent='Подготовьте запрос или свяжитесь с Андреем напрямую.';}
  const dialog=$('#photo-dialog');
  if(dialog){let opener;
    document.querySelectorAll('[data-photo]').forEach(button=>button.addEventListener('click',()=>{opener=button;$('#photo-large').src=button.dataset.photo;$('#photo-large').alt=button.dataset.caption;$('#photo-caption').textContent=button.dataset.caption;dialog.showModal();}));
    $('.lightbox-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>opener?.focus({preventScroll:true}));dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  }
})();
