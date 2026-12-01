(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const menu = $('.menu-button');
  const nav = $('#navigation');
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    nav.classList.toggle('is-open', open);
  });
  nav.addEventListener('click', event => {
    if (!event.target.closest('a')) return;
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Открыть меню');
    nav.classList.remove('is-open');
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      menu.click(); menu.focus();
    }
  });

  const situations = {
    home: {
      title: 'Канализация для постоянной жизни',
      description: 'Для расчёта важно знать, сколько человек живёт в доме и какие точки расхода воды используются каждый день.',
      factors: ['Количество жильцов и санузлов', 'Грунт и уровень грунтовых вод', 'Расстояние от дома и подъезд техники'],
      note: 'Схему и объём определяют после оценки участка.'
    },
    dacha: {
      title: 'Канализация для дачи',
      description: 'Расскажите, как часто приезжаете и сколько человек бывает одновременно. Это поможет обсудить необходимый объём системы.',
      factors: ['Сезонность и частота приездов', 'Душ, туалет, кухня и другие точки расхода', 'Расположение колодца или скважины'],
      note: 'Сезонное проживание тоже требует оценки грунта и воды.'
    },
    water: {
      title: 'Сначала оценим условия',
      description: 'Если весной участок подтапливает или вода стоит близко к поверхности, сообщите об этом до выбора колец.',
      factors: ['Как меняется уровень воды по сезонам', 'Есть ли подтопление после дождей', 'Где находятся дом и источники воды'],
      note: 'Подходящую систему можно определить только с учётом участка.'
    }
  };
  let selected = 'home';
  const tabs = [...document.querySelectorAll('[role=tab]')];
  function selectSituation(tab) {
    selected = tab.dataset.type;
    tabs.forEach(t => { t.setAttribute('aria-selected', String(t === tab)); t.tabIndex = t === tab ? 0 : -1; });
    const data = situations[selected];
    $('#plot-title').textContent = data.title;
    $('#plot-description').textContent = data.description;
    $('#plot-note').textContent = data.note;
    $('#plot-factors').replaceChildren(...data.factors.map(text => { const li = document.createElement('li'); li.textContent = text; return li; }));
    $('#plot-panel').setAttribute('aria-labelledby', tab.id);
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectSituation(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (['ArrowRight','ArrowDown'].includes(event.key)) next = (index + 1) % tabs.length;
      if (['ArrowLeft','ArrowUp'].includes(event.key)) next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault(); tabs[next].focus(); selectSituation(tabs[next]);
    });
  });
  $('#choose-situation').addEventListener('click', () => {
    if (selected === 'dacha') document.querySelector('[name=living][value="Сезонно, дача"]').checked = true;
    if (selected === 'home') document.querySelector('[name=living][value="Постоянное проживание"]').checked = true;
    if (selected === 'water') $('#water').value = 'Близко к поверхности';
    $('#request').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    $('#place').focus({preventScroll:true});
  });

  const dialog = $('#brief-dialog');
  const output = $('#brief-output');
  const status = $('.copy-status');
  let brief = '';
  $('#brief-form').addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const place = data.get('place').trim();
    if (!place) { $('#place').setCustomValidity('Укажите населённый пункт.'); $('#place').reportValidity(); return; }
    $('#place').setCustomValidity('');
    brief = [
      'Андрей, здравствуйте! Нужен расчёт канализации из ЖБИ колец.',
      '',
      `Участок: ${place}`,
      `Проживание: ${data.get('living')}`,
      `Количество человек: ${data.get('people')}`,
      `Грунтовые воды: ${data.get('water')}`,
      data.get('comment').trim() ? `Дополнительно: ${data.get('comment').trim()}` : '',
      '',
      'Подскажите, какие ещё данные нужны, что войдёт в стоимость и когда можно обсудить выезд?'
    ].filter((line,index,array) => line || array[index - 1] !== '').join('\n');
    output.value = brief;
    status.textContent = '';
    $('#copy-brief').textContent = 'Скопировать текст';
    dialog.showModal();
  });
  $('#place').addEventListener('input', () => $('#place').setCustomValidity(''));
  $('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); } });
  $('#copy-brief').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(brief);
      status.textContent = 'Текст скопирован. Теперь отправьте его Андрею.';
      $('#copy-brief').textContent = 'Скопировано';
    } catch {
      output.focus(); output.select();
      status.textContent = 'Текст выделен. Скопируйте его через меню устройства или скачайте файл.';
    }
  });
  $('#download-brief').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob(['\uFEFF' + brief], {type:'text/plain;charset=utf-8'}));
    const a = document.createElement('a'); a.href = url; a.download = 'zapros-kanalizaciya.txt'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = 'Файл подготовлен к скачиванию. Его можно отправить исполнителю.';
  });

  const contact = window.SITE_CONTACT || {};
  const safeUrl = value => {
    try { const url = new URL(value); return url.protocol === 'https:' ? url.href : ''; } catch { return ''; }
  };
  const url = safeUrl(contact.messengerUrl) || safeUrl(contact.kufarUrl) || (/^\+375\d{9}$/.test(contact.phone) ? 'tel:' + contact.phone : '');
  if (url) {
    document.querySelectorAll('[data-contact-link]').forEach(link => { link.href = url; link.hidden = false; if (url.startsWith('https:')) { link.target = '_blank'; link.rel = 'noopener noreferrer'; } });
    $('.request-note').textContent = 'Подготовьте запрос и отправьте его Андрею по ссылке ниже.';
  }
  let heroVisible = true, requestVisible = false;
  function updateSticky() { $('.mobile-cta').classList.toggle('visible', !heroVisible && !requestVisible); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { heroVisible = entries[0].isIntersecting; updateSticky(); }).observe($('.hero'));
    new IntersectionObserver(entries => { requestVisible = entries[0].isIntersecting; updateSticky(); }).observe($('#request'));
  }
})();
