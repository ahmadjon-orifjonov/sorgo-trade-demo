// Sorgo Trade v3: 1) шов и гребень при появлении, 2) заявка из нескольких артикулов, 3) лупа, 4) меню.
(() => {
  const d = document, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];

  // 1. Каждый шов и снимок открывается один раз
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
  $$('.cb,.st,.draw').forEach((el) => io.observe(el));
  // Открытому снимку маска больше не нужна: меньше перерисовки
  d.addEventListener('animationend', (e) => { if (e.animationName === 'comb') e.target.classList.add('done'); });

  // 2. Заявка: список кодов хранится в браузере, форма не нужна
  const KEY = 'sorgo-zayavka', C = d.body.dataset;
  let mem = [];
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return mem; } };
  const write = (l) => { mem = l; try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* приватный режим: список живёт до перезагрузки */ } draw(); };
  const pill = $('.pill'), dlg = $('.req'), msg = $('.req__m');
  const text = (l) => `Здравствуйте! Интересуют артикулы: ${l.join(', ')}. Подскажите цену и условия поставки.`;
  const names = JSON.parse($('#names').textContent);
  const adds = $$('[data-add]');
  function draw() {
    const l = read();
    pill.classList.toggle('on', l.length > 0);
    $('b', pill).textContent = l.length;
    adds.forEach((b) => { const v = String(l.includes(b.dataset.add)); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); });
    if (dlg.open) list(l);
  }
  // Список в окне рисуется только при открытии: нажатие «В заявку» остаётся лёгким
  function list(l) {
    $('ul', dlg).replaceChildren(...l.map((c) => {
      const li = d.createElement('li');
      li.innerHTML = '<b class="code" translate="no"></b><span></span><button type="button"><svg class="ic" aria-hidden="true"><use href="#i-x"/></svg></button>';
      $('b', li).textContent = c;
      $('span', li).textContent = names[c] || '';
      const x = $('button', li);
      x.setAttribute('aria-label', `Убрать ${c}`);
      x.onclick = () => { write(read().filter((i) => i !== c)); if (!read().length) dlg.close(); };
      return li;
    }));
    $('[data-wa]', dlg).href = `${C.wa}?text=${encodeURIComponent(text(l))}`;
  }
  d.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]');
    if (!b) return;
    const c = b.dataset.add, l = read();
    write(l.includes(c) ? l.filter((i) => i !== c) : [...l, c]);
    pill.classList.remove('tie');
    requestAnimationFrame(() => pill.classList.add('tie'));
  });
  pill.onclick = () => { msg.textContent = ''; list(read()); dlg.showModal(); };
  $('[data-close]', dlg).onclick = () => dlg.close();
  dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };
  // Telegram по номеру не принимает готовый текст: копируем список, человек вставляет его в чат
  $('[data-tg]', dlg).onclick = () => {
    const t = text(read());
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject())
      .then(() => { msg.textContent = 'Список скопирован. Вставьте его в чат Telegram.'; })
      .catch(() => { msg.textContent = t; });
  };
  addEventListener('storage', draw);
  draw();

  // 3. Лупа: крупный снимок грузится при первом обращении
  const z = $('.zoom[data-hi]');
  if (z) {
    let hi;
    const at = (e) => {
      const r = z.getBoundingClientRect();
      z.style.setProperty('--zx', `${((e.clientX - r.left) / r.width) * 100}%`);
      z.style.setProperty('--zy', `${((e.clientY - r.top) / r.height) * 100}%`);
    };
    const load = () => {
      if (hi) return;
      hi = new Image();
      hi.className = 'zoom__hi';
      hi.alt = '';
      hi.onload = () => hi.classList.add('ok');
      hi.src = z.dataset.hi;
      z.append(hi);
    };
    const set = (on) => { z.classList.toggle('z', on); z.setAttribute('aria-pressed', on); };
    z.addEventListener('pointerenter', load, { once: true });
    z.addEventListener('pointermove', at, { passive: true });
    z.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') set(false); });
    z.addEventListener('click', (e) => { load(); if (e.detail) at(e); set(!z.classList.contains('z')); });
  }

  // Фильтр работает на CSS; здесь только возврат к началу списка, чтобы страница не «проваливалась»
  const f = $('.filt');
  if (f) f.addEventListener('change', () => { if (f.parentElement.getBoundingClientRect().top < 0) f.parentElement.scrollIntoView(); });

  // 4. Меню закрывается после выбора и по Esc
  const m = $('.menu');
  m.addEventListener('click', (e) => { if (e.target.closest('a')) m.open = false; });
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && m.open) { m.open = false; $('summary', m).focus(); } });
})();
