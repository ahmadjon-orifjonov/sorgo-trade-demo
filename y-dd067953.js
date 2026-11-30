// Sorgo Trade v6 (sayt nusxasi, ru/en — matn <html lang> bo'yicha): 1) bloklar va suratlarning yumshoq chiqishi, 2) «В запрос» -> bitta WhatsApp xabari, 3) menyu.
(() => {
  const d = document, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];

  // 1. Ekranga kirganda bir marta (birinchi ekran yashirilmaydi)
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -6% 0px' });
  $$('.fade,.rv,.draw').forEach((el) => io.observe(el));

  // 2. Запрос: belgilangan artikullar brauzerda saqlanadi, forma yo'q
  const KEY = 'sorgo-zapros', bar = $('.req'), adds = $$('[data-add]');
  let mem = [];
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return mem; } };
  const write = (l) => { mem = l; try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* xususiy rejim */ } draw(); };
  const EN = d.documentElement.lang === 'en';
  const text = (l) => (EN ? `Hello! I'm interested in articles: ${l.join(', ')}. Could you send the price and delivery terms?` : `Здравствуйте! Интересуют артикулы: ${l.join(', ')}. Подскажите цену и условия поставки.`);
  const plural = (n) => (n % 10 === 1 && n % 100 !== 11 ? 'артикул' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'артикула' : 'артикулов');
  function draw() {
    const l = read();
    bar.classList.toggle('on', l.length > 0);
    $('b', bar).textContent = EN ? `${l.length} in the request` : `В запросе ${l.length} ${plural(l.length)}`;
    $('span', bar).textContent = l.join(', ');
    $('[data-wa]', bar).href = `${d.body.dataset.wa}?text=${encodeURIComponent(text(l))}`;
    // aloqa blokidagi «Ваш запрос»: tanlangan kodlar shu yerda ko'rinadi
    $$('.zap').forEach((z) => {
      z.classList.toggle('on', l.length > 0);
      $('.zap__l', z).replaceChildren(...l.map((c) => {
        const b = d.createElement('button');
        b.type = 'button'; b.dataset.add = c; b.setAttribute('aria-label', EN ? `Remove ${c} from the request` : `Убрать ${c} из запроса`); b.textContent = c;
        b.insertAdjacentHTML('beforeend', '<svg class="ic" aria-hidden="true"><use href="#i-x"/></svg>');
        return b;
      }));
      $('[data-zwa]', z).href = `${d.body.dataset.wa}?text=${encodeURIComponent(text(l))}`;
    });
    adds.forEach((b) => { const v = String(l.includes(b.dataset.add)); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); });
  }
  d.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]');
    if (!b) return;
    const c = b.dataset.add, l = read();
    write(l.includes(c) ? l.filter((i) => i !== c) : [...l, c]);
  });
  $('[data-clear]', bar).onclick = () => write([]);
  // aloqa bloki ko'rinib turganda pastki panel takrorlanmaydi
  const zap = $('.zap');
  if (zap) new IntersectionObserver(([e]) => bar.classList.toggle('hide', e.isIntersecting)).observe(zap);
  $$('[data-ztg]').forEach((b) => {
    b.onclick = () => {
      const t = text(read());
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject())
        .then(() => { b.textContent = EN ? 'Copied, paste it into Telegram' : 'Скопировано, вставьте в Telegram'; })
        .catch(() => { b.textContent = t; });
    };
  });
  // Telegram raqam havolasi tayyor matnni qabul qilmaydi: ro'yxat nusxalanadi
  $('[data-tg]', bar).onclick = () => {
    const m = $('.req__m', bar), t = text(read());
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject())
      .then(() => { m.textContent = EN ? 'List copied, paste it into the Telegram chat' : 'Список скопирован, вставьте его в чат Telegram'; })
      .catch(() => { m.textContent = t; });
    setTimeout(() => { m.textContent = ''; }, 4000);
  };
  addEventListener('storage', draw);
  draw();

  // Filtr CSS'da; bu yerda faqat ro'yxat boshiga qaytarish
  const f = $('.filt');
  if (f) f.addEventListener('change', () => { if (f.getBoundingClientRect().top < 0) f.scrollIntoView({ block: 'start' }); });

  // 3. Menyu tanlovdan keyin va Esc bilan yopiladi
  const menu = $('.menu');
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false; });
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });
})();
