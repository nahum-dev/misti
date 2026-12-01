/* ===== Misti · interacciones ===== */
(() => {
  const WA = '50360565800';
  const wa = (t) => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
  document.documentElement.classList.add('js');

  // 1) Botones y enlaces de WhatsApp con mensaje prellenado (data-wa)
  document.querySelectorAll('[data-wa]').forEach((el) => {
    const url = wa(el.dataset.wa);
    if (el.tagName === 'A') el.href = url;
    else el.addEventListener('click', () => window.open(url, '_blank', 'noopener'));
    if (el.tagName === 'A') { el.target = '_blank'; el.rel = 'noopener'; }
  });

  // 2) Filtros del catálogo
  const tabs = document.querySelectorAll('.tabs .tab');
  const cards = document.querySelectorAll('#catalogo .card');
  tabs.forEach((tab) => tab.addEventListener('click', () => {
    tabs.forEach((t) => t.classList.toggle('on', t === tab));
    cards.forEach((c) => {
      const ok = tab.dataset.f === 'todos' || c.dataset.cat.split(' ').includes(tab.dataset.f);
      c.classList.toggle('hide', !ok);
    });
  }));

  // 3) Menú móvil
  const nav = document.querySelector('.nav');
  const burger = document.querySelector('.burger');
  burger.addEventListener('click', () => {
    burger.setAttribute('aria-expanded', nav.classList.toggle('open'));
  });
  nav.querySelectorAll('.links a').forEach((a) => a.addEventListener('click', () => {
    nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false');
  }));

  // 4) Cotizador (evento / B2B) -> WhatsApp
  const qf = document.getElementById('cotizador'); let tipo = 'evento';
  qf.querySelectorAll('.qt').forEach((b) => b.addEventListener('click', () => {
    tipo = b.dataset.t;
    qf.querySelectorAll('.qt').forEach((x) => x.classList.toggle('on', x === b));
    document.getElementById('lbN').textContent = tipo === 'b2b' ? 'Nombre del negocio' : 'Tu nombre';
  }));
  qf.addEventListener('submit', (e) => {
    e.preventDefault(); const f = new FormData(qf);
    const quien = tipo === 'b2b' ? `${f.get('n')} (cafetería/restaurante)` : f.get('n');
    const para = tipo === 'b2b' ? 'mi negocio (cotización mayorista)' : 'un evento / celebración';
    window.open(wa(`Hola Misti, soy ${quien}. Quiero cotizar postres para ${para}.\n- Postre de interés: ${f.get('p') || 'por definir'}\n- Cantidad aproximada: ${f.get('q')} porciones\n- Fecha estimada: ${f.get('f') || 'por definir'}`), '_blank', 'noopener');
  });

  // 5) Mini-carrito -> WhatsApp
  const $ = (id) => document.getElementById(id);
  const cart = {}, money = (n) => '$' + n.toFixed(2), pad = (n) => String(n).padStart(2, '0');
  const drawer = $('cart'), ov = $('ov'), cd = $('cd');
  const minDate = () => { const d = new Date(Date.now() + 864e5); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const tooSoon = () => cd.value && new Date(cd.value) < new Date(Date.now() + 864e5 - 6e4);
  const MSG24 = 'Elige una fecha y hora con al menos 24 horas de anticipación.';
  const toggle = (o) => {
    cd.min = minDate(); drawer.classList.toggle('open', o); ov.classList.toggle('on', o);
    drawer.setAttribute('aria-hidden', String(!o)); document.body.style.overflow = o ? 'hidden' : '';
  };
  $('cartBtn').onclick = () => toggle(true);
  $('cx').onclick = ov.onclick = () => toggle(false);
  document.addEventListener('keydown', (e) => e.key === 'Escape' && toggle(false));
  cd.addEventListener('change', () => { if (tooSoon()) { cd.value = ''; $('ce').textContent = MSG24; } else $('ce').textContent = ''; });

  function render() {
    const items = Object.values(cart); let n = 0, total = 0, all = true;
    $('lines').innerHTML = items.map((i) => {
      n += i.q; total += i.price * i.q;
      const k = `${i.name}|${i.unit}`;
      return `<div class="line"><div><b>${i.name}</b><small>${i.unit ? i.unit + ' · ' : ''}${money(i.price)}</small></div>
      <div class="qty"><button class="qb" data-k="${k}" data-d="-1" aria-label="Quitar uno"><svg class="ic"><use href="#i-minus"/></svg></button><span>${i.q}</span>
      <button class="qb" data-k="${k}" data-d="1" aria-label="Agregar uno"><svg class="ic"><use href="#i-plus"/></svg></button></div></div>`;
    }).join('');
    $('empty').hidden = n > 0; $('cn2').textContent = n;
    $('tot').textContent = money(total);
  }
  $('lines').addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]'); if (!b) return;
    const it = cart[b.dataset.k]; it.q += +b.dataset.d; if (it.q < 1) delete cart[b.dataset.k]; render();
  });
  document.querySelectorAll('#catalogo .add').forEach((b) => b.addEventListener('click', () => {
    const card = b.closest('.card'), sel = card.querySelector('.unit'), opt = sel && sel.selectedOptions[0], name = card.dataset.name;
    const unit = opt ? opt.text.split(' — ')[0] : '', price = parseFloat(opt ? opt.value : b.dataset.price), k = `${name}|${unit}`;
    cart[k] = cart[k] || { name, unit, price, q: 0 }; cart[k].q++; render();
    const fab = $('cartBtn'); fab.classList.remove('bump'); void fab.offsetWidth; fab.classList.add('bump');
    const o = b.innerHTML; b.textContent = '¡Agregado!'; setTimeout(() => { b.innerHTML = o; }, 900);
  }));
  $('send').addEventListener('click', () => {
    const items = Object.values(cart), err = $('ce'), name = $('cn').value.trim(); err.textContent = '';
    if (!items.length) { err.textContent = 'Agrega al menos un postre a tu pedido.'; return; }
    if (!name) { err.textContent = 'Escribe tu nombre para continuar.'; return; }
    if (!cd.value || tooSoon()) { err.textContent = MSG24; return; }
    const lista = items.map((i) => `- ${i.q} × ${i.name}${i.unit ? ' — ' + i.unit : ''} · ${money(i.price * i.q)}`).join('\n');
    const fecha = new Date(cd.value).toLocaleString('es-SV', { dateStyle: 'full', timeStyle: 'short' });
    const m = document.querySelector('input[name=mod]:checked').value, modo = m.startsWith('Punto') ? `${m}: ${$('cp').value}` : m;
    window.open(wa(`Hola Misti, quiero hacer este pedido:\n${lista}\n\nTotal estimado: ${$('tot').textContent}\nEntrega: ${fecha}\nModalidad: ${modo}\nNombre: ${name}`), '_blank', 'noopener');
  });
  document.querySelectorAll('input[name=mod]').forEach((r) => r.addEventListener('change', () => { $('cpWrap').hidden = document.querySelector('input[name=mod]:checked').value.startsWith('Entrega'); }));
  document.querySelectorAll('a[href="#cotizador"]').forEach((a) => a.addEventListener('click', () => qf.querySelector('.qt[data-t=evento]').click()));
  render();

  // 6) Suscripción a Mailchimp en segundo plano (JSONP): el visitante nunca sale de la página
  const nf = $('newsForm'), nb = nf.querySelector('button'), nerr = $('newsErr');
  const gracias = () => {
    const code = nf.dataset.cupon || '';
    $('couponCode').textContent = code; $('coupon').hidden = !code;
    nf.reset(); nf.hidden = true; nerr.hidden = true; $('newsOk').hidden = false;
  };
  nf.addEventListener('submit', (e) => {
    e.preventDefault(); if (nb.disabled) return;
    const label = nb.textContent, cb = 'mcCb' + Date.now(), s = document.createElement('script');
    const url = new URL(nf.action.replace('/post?', '/post-json?')); // post-json = versión JSONP
    new FormData(nf).forEach((v, k) => url.searchParams.set(k, v));  // EMAIL + campo antispam b_...
    url.searchParams.set('c', cb);
    nb.disabled = true; nb.textContent = 'Enviando...'; nerr.hidden = true;
    let done = false;
    const end = (ok, msg = '') => {
      if (done) return; done = true; clearTimeout(t); delete window[cb]; s.remove();
      nb.disabled = false; nb.textContent = label;
      if (ok) return gracias();
      nerr.textContent = /valid/i.test(msg) ? 'Revisa tu correo: no parece válido.' : 'No pudimos completar tu suscripción. Inténtalo de nuevo en un momento.';
      nerr.hidden = false;
    };
    const t = setTimeout(() => end(false), 10000);
    // Éxito, o correo que ya estaba suscrito (Mailchimp responde "error" con "already subscribed")
    window[cb] = (r) => end(r.result === 'success' || /already subscribed|ya est/i.test(r.msg || ''), r.msg);
    s.onerror = () => end(false); s.src = url.href; document.head.appendChild(s);
  });

  // 7) Acordeón FAQ
  document.querySelectorAll('.q').forEach((q) => q.addEventListener('click', () => {
    const a = q.parentElement.nextElementSibling, open = q.getAttribute('aria-expanded') === 'true';
    q.setAttribute('aria-expanded', String(!open)); a.style.maxHeight = open ? 0 : a.scrollHeight + 'px';
  }));

  // 5) Revelado al hacer scroll (IntersectionObserver)
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('on'); io.unobserve(en.target); }
  }), { threshold: 0.15 });
  document.querySelectorAll('.sub,.pillars>div,.quote,.pb,.news,blockquote,.ticks,.founder,.about-text,.loc>*').forEach((el) => {
    el.classList.add('rv'); io.observe(el);
  });

  document.getElementById('y').textContent = new Date().getFullYear();
})();
