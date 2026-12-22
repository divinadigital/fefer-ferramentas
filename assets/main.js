/* =====================================================================
   FeFER, script compartilhado por todas as páginas
   - monta topo, rodapé, chamada final (CTA) e botão do WhatsApp
   - preenchimento direcional dos botões  [data-fill], [data-fill="x"], [data-fill="y"]
   - animações de entrada com Motion       [data-reveal]
   - lista de orçamento (vários produtos numa mensagem só)
   Os textos vêm de assets/content.js e os produtos de assets/products.js
   ===================================================================== */
(() => {
const M = window.Motion || null;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = [0.22, 1, 0.36, 1];
const SITE = window.FEFER_SITE || {};
const C = SITE.contato || {};
const CATS = Object.fromEntries(Object.entries(SITE.categorias || {}).map(([s, c]) => [s, c.nome]));
const PRODUCTS = window.FEFER_PRODUCTS || [];
/* travessões e barras do cadastro antigo viram vírgula só na exibição; o cadastro não muda */
PRODUCTS.forEach(p => { p.name = p.name.replace(/\s+[–—|]\s+/g, ', ').replace(/\s{2,}/g, ' ').trim(); });
const page = document.body.dataset.page || '';

const icon = {
  arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M12 5v14M5 12h14"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8"><path d="m5 12.5 4.5 4.5L19 7"/></svg>',
  list:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2" fill="currentColor"/><circle cx="4.5" cy="12" r="1.2" fill="currentColor"/><circle cx="4.5" cy="18" r="1.2" fill="currentColor"/></svg>',
  close:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  wa:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>',
  share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 15V4M8 7.5 12 3.5l4 4M5 12v7a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-7"/></svg>',
  gear:'<svg class="gear" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.4 13a7.7 7.7 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.6 7.6 0 0 0-1.7-1L15 3.3h-4L10.7 6a7.6 7.6 0 0 0-1.7 1l-2.5-1-2 3.5L4.6 11a7.7 7.7 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.6 7.6 0 0 0 1.7 1l.3 2.7h4l.3-2.7a7.6 7.6 0 0 0 1.7-1l2.5 1 2-3.5zM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7z"/></svg>',
};

/* ---------- helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* *palavra* vira destaque */
const mark = (s, cls = 'hl') => esc(s).replace(/\*([^*]+)\*/g, `<span class="${cls}">$1</span>`);
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const param = k => new URLSearchParams(location.search).get(k);
const wa = msg => `https://api.whatsapp.com/send/?phone=${C.whatsapp || ''}` + (msg ? `&text=${encodeURIComponent(msg)}` : '');
const productUrl = p => `produto.html?p=${encodeURIComponent(p.slug)}`;
const catUrl = slug => slug === 'maquinas' ? 'maquinas.html' : `catalogo.html?cat=${encodeURIComponent(slug)}`;
const countByCat = PRODUCTS.reduce((a, p) => (a[p.cat] = (a[p.cat] || 0) + 1, a), {});
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } },
};

/* corta um texto na última palavra inteira */
const clip = (t, n = 150) => { t = String(t || '').trim(); return t.length <= n && !/[a-zà-ú,]$/i.test(t) ? t : t.slice(0, n).replace(/[\s,;:]+\S*$/, '') + '...'; };

/* ---------- descrições: separa a ficha técnica do texto corrido ----------
   O cadastro traz medidas em linhas do tipo "– Peso: 18kg". Aqui elas viram pares nome/valor. */
const BUL = /^[–—‑\-•›*]\s*/;
const tidy = t => t.replace(/(\d)\s+[–—]\s+(?=\d)/g, '$1 a ').replace(/\s+[–—]\s+/g, ', ');
const decode = t => t.replace(/&#8211;|&ndash;|&#8212;|&mdash;/g, '–').replace(/&nbsp;/g, ' ').replace(/&#8243;|&#8221;|&#8220;/g, '"').replace(/&amp;/g, '&').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n));
const NOT_SPEC = /^(descri|nome|obs|importante|nota|condi|benef|vantag|aplica|indicad|ideal|exemplo|https?)/i;
function kv(html) {
  const t = decode(html.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
  const dash = BUL.test(t), m = t.replace(BUL, '').match(/^([^:]{1,44}):\s*(\S.*)$/);
  if (!m || m[2].length > 90 || NOT_SPEC.test(m[1]) || (!dash && m[1].split(' ').length > 6)) return null;
  return [m[1].trim(), tidy(m[2]).replace(/[;.]$/, '')];
}
const pieces = desc => decode(String(desc || '')).split(/<\/?(?:p|ul|ol|li|h4|table|tr)>|<br\s*\/?>/).map(x => x.trim()).filter(Boolean);
/* "3 mm: 10" sozinho não é ficha; exige pelo menos dois pares */
const specs = p => { const l = pieces(p.desc).map(kv).filter(Boolean); return l.length > 1 ? l : []; };
/* primeiro trecho de texto corrido, sem medidas nem listas */
const lead = (p, n = 230) => { const t = pieces(p.desc).map(x => x.replace(/<[^>]+>/g, '').trim()).find(x => (x.length > 60 || (x.length > 40 && /[.!]$/.test(x))) && !BUL.test(x) && !kv(x)); if (!t) return ''; const c = clip(tidy(t), n), end = c.search(/[.!?][^.!?]*\.\.\.$/); return c.endsWith('...') && end > n * .45 ? c.slice(0, end + 1) : c; };
/* monta a descrição completa: pares viram tabela, itens com traço viram lista, o resto continua texto */
function format(desc) {
  const box = document.createElement('div'); box.innerHTML = desc || '';
  const rows = [];
  const text = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent.trim(); };
  [...box.childNodes].forEach(n => {
    if (n.nodeType === 3) { if (n.textContent.trim()) rows.push(['p', esc(tidy(n.textContent.trim()))]); return; }
    if (n.nodeType !== 1) return;
    if (/^(UL|OL)$/.test(n.tagName)) { [...n.children].forEach(li => { const k = kv(li.innerHTML); rows.push(k ? ['kv', k] : ['li', tidy(li.innerHTML)]); }); return; }
    if (n.tagName !== 'P') { rows.push(['html', n.outerHTML]); return; }
    let run = [];
    const flush = () => { if (run.length) rows.push(['p', run.join('<br>')]); run = []; };
    n.innerHTML.split(/<br\s*\/?>/).forEach(l => {
      const t = text(l); if (!t) return;
      const k = kv(l);
      if (k) { flush(); rows.push(['kv', k]); }
      else if (BUL.test(t) && t.length > 2) { flush(); rows.push(['li', tidy(l.replace(/^((?:\s|&nbsp;|<[^>]+>)*)[–—‑\-•›*]\s*/, '$1'))]); }
      else if (/^<(strong|b)>[^<]{2,60}<\/\1>:?$/.test(l.trim())) { flush(); rows.push(['h', t.replace(/:$/, '')]); }
      else run.push(tidy(l));
    });
    flush();
  });
  let out = '', i = 0;
  while (i < rows.length) {
    const type = rows[i][0]; let j = i; while (j < rows.length && rows[j][0] === type) j++;
    const g = rows.slice(i, j).map(x => x[1]);
    out += type === 'kv' ? `<dl class="spec">${g.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`
      : type === 'li' ? `<ul>${g.map(x => `<li>${x}</li>`).join('')}</ul>`
      : type === 'h' ? g.map(x => `<h3>${esc(x)}</h3>`).join('') : type === 'p' ? g.map(x => `<p>${x}</p>`).join('') : g.join('');
    i = j;
  }
  return out;
}

/* ---------- versões menores das imagens ----------
   O WordPress guarda cópias reduzidas de cada imagem. Se a cópia não existir, volta para a original. */
const WP = /\/wp-content\/uploads\/.+\.(png|jpe?g|webp)$/i;
const thumb = (url, n) => WP.test(url || '') && !/-\d+x\d+\.\w+$/.test(url) ? url.replace(/(\.\w+)$/, `-${n}x${n}$1`) : url;
const bannerSet = url => WP.test(url || '') && /1920x839/.test(url)
  ? [[600, 262], [768, 336], [1024, 447], [1536, 671]].map(([w, h]) => `${url.replace(/(\.\w+)$/, `-${w}x${h}$1`)} ${w}w`).join(', ') + `, ${url} 1920w` : '';
addEventListener('error', e => {
  const i = e.target;
  if (i.tagName !== 'IMG' || !i.dataset.full) return;
  const full = i.dataset.full; delete i.dataset.full; i.removeAttribute('srcset'); i.src = full;
}, true);

/* ---------- busca, marcas e ordem do catálogo (usadas no topo e no catálogo) ---------- */
const MARCAS_EXTRA = ['Autoblock', 'Dry Cut', 'Euron', 'Feeler', 'Heinz', 'HTOM', 'King Tools', 'Kitagawa', 'Manrod', 'Pinnacle', 'Quazar', 'Simco', 'Vonder', 'Worker'];
const plain = h => String(h || '').replace(/<[^>]+>/g, ' ');
const INDEX = PRODUCTS.map(p => ({ p, name: norm(p.name), hay: norm([p.name, CATS[p.cat], (p.sub || []).join(' '), plain(p.desc)].join(' ')) }));
const BRANDS = [...new Set([...((SITE.marcas || {}).nomes || []), ...MARCAS_EXTRA])]
  .map(n => ({ nome: n, slugs: new Set(INDEX.filter(x => (` ${x.name.replace(/[^a-z0-9+]+/g, ' ')} `).includes(` ${norm(n)} `)).map(x => x.p.slug)) }))
  .filter(b => b.slugs.size).sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
const isPromo = p => /black (november|friday)/i.test(p.desc + p.short);
/* ordem padrão: destaques primeiro, depois uma categoria de cada vez, e campanhas com data por último */
const ORDER = (() => {
  const top = ((SITE.inicio || {}).destaques || []).map(s => PRODUCTS.find(p => p.slug === s)).filter(p => p && !isPromo(p));
  const rest = PRODUCTS.filter(p => !top.includes(p) && !isPromo(p));
  const groups = Object.keys(CATS).map(c => rest.filter(p => p.cat === c));
  const mix = [];
  for (let i = 0; groups.some(g => g[i]); i++) groups.forEach(g => g[i] && mix.push(g[i]));
  const all = [...top, ...mix, ...rest.filter(p => !CATS[p.cat]), ...PRODUCTS.filter(isPromo)];
  return new Map(all.map((p, i) => [p.slug, i]));
})();
/* "brocas" também acha "broca"; nome vale mais do que descrição */
function search(q) {
  const terms = norm(q).split(/\s+/).filter(Boolean).map(t => t.length > 3 ? t.replace(/s$/, '') : t);
  if (!terms.length) return PRODUCTS.slice().sort((a, b) => ORDER.get(a.slug) - ORDER.get(b.slug));
  const score = x => (x.name.includes(terms.join(' ')) ? 0 : terms.every(t => x.name.includes(t)) ? 1 : 2) + (x.name.startsWith(terms[0]) ? 0 : .5);
  return INDEX.filter(x => terms.every(t => x.hay.includes(t))).map(x => [score(x), x.p])
    .sort((a, b) => a[0] - b[0] || ORDER.get(a[1].slug) - ORDER.get(b[1].slug)).map(x => x[1]);
}

const quoteLabel = on => `${on ? icon.check : icon.plus}<span>${on ? 'Na lista' : 'Orçar'}</span>`;
function card(p) {
  const img = p.img[0] || {};
  const inList = Quote.has(p.slug);
  return `<article class="prod" data-reveal data-cat="${esc(p.cat)}">
    <a class="pic" href="${productUrl(p)}" tabindex="-1" aria-hidden="true"><img src="${esc(img.t || img.s)}" srcset="${esc(img.ss)}" sizes="(max-width:640px) 45vw, 280px" alt="" loading="lazy" decoding="async"></a>
    <div class="info">
      <span class="tag">${esc(CATS[p.cat] || '')}</span>
      <h3><a href="${productUrl(p)}">${esc(p.name)}</a></h3>
      <div class="prod-actions">
        <a class="more" href="${productUrl(p)}" tabindex="-1" aria-hidden="true">Ver produto ${icon.arrow}</a>
        <button class="add-quote${inList ? ' on' : ''}" type="button" data-quote="${esc(p.slug)}" aria-pressed="${inList}" aria-label="${inList ? 'Remover da' : 'Adicionar à'} lista de orçamento: ${esc(p.name)}" title="Lista de orçamento">${quoteLabel(inList)}</button>
      </div>
    </div>
  </article>`;
}

/* ---------- lista de orçamento ---------- */
const Quote = {
  items: store.get('fefer-orcamento', []).filter(i => PRODUCTS.some(p => p.slug === i.slug)),
  obs: store.get('fefer-orcamento-obs', ''),
  has(slug) { return this.items.some(i => i.slug === slug); },
  save() { store.set('fefer-orcamento', this.items); this.render(); },
  toggle(slug) {
    if (this.has(slug)) this.remove(slug);
    else { this.items.push({ slug, qtd: 1 }); toast('Adicionado à lista', { label:'Ver lista', run: () => openQuote() }); this.bump(); }
    this.save(); this.sync();
  },
  /* remover sempre dá a chance de desfazer */
  remove(slug) {
    const before = this.items.slice();
    this.items = slug ? this.items.filter(i => i.slug !== slug) : [];
    toast(slug ? 'Removido da lista' : 'Lista esvaziada', { label:'Desfazer', run: () => { this.items = before; this.save(); this.sync(); } });
  },
  sync() {
    document.querySelectorAll('[data-quote]').forEach(b => {
      const on = this.has(b.dataset.quote);
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      if (b.classList.contains('add-quote')) {
        b.innerHTML = quoteLabel(on);
        b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/^(Remover da|Adicionar à)/, on ? 'Remover da' : 'Adicionar à'));
      }
      if (b.dataset.label !== undefined) b.querySelector('.lbl').textContent = b.dataset.short !== undefined ? (on ? 'Na lista' : 'Pôr na lista') : (on ? 'Na lista de orçamento' : 'Adicionar à lista');
    });
  },
  bump() {
    const b = document.querySelector('.quote-btn');
    if (b && M && !reduce) M.animate(b, { scale:[1, 1.18, 1] }, { duration:.45, ease });
  },
  message() {
    const lines = this.items.map(i => {
      const p = PRODUCTS.find(x => x.slug === i.slug);
      return p ? `${i.qtd}x ${p.name}` : null;
    }).filter(Boolean);
    return `Olá! Gostaria de um orçamento para os itens abaixo:\n\n${lines.join('\n')}${this.obs.trim() ? `\n\nObservação: ${this.obs.trim()}` : ''}\n\nObrigado!`;
  },
  render() {
    const n = this.items.length;
    document.querySelectorAll('.quote-count').forEach(e => { e.textContent = n; e.hidden = !n; });
    const list = document.getElementById('quoteList');
    if (!list) return;
    list.innerHTML = n ? this.items.map(i => {
      const p = PRODUCTS.find(x => x.slug === i.slug);
      if (!p) return '';
      const img = p.img[0] || {};
      return `<li>
        <img src="${esc(img.t || img.s)}" alt="">
        <div><a href="${productUrl(p)}">${esc(p.name)}</a>
          <div class="qty" role="group" aria-label="Quantidade">
            <button type="button" data-q="-1" data-s="${esc(p.slug)}" aria-label="Diminuir">−</button>
            <input type="number" inputmode="numeric" min="1" max="9999" value="${i.qtd}" data-qtd="${esc(p.slug)}" aria-label="Quantidade de ${esc(p.name)}">
            <button type="button" data-q="1" data-s="${esc(p.slug)}" aria-label="Aumentar">+</button>
          </div>
        </div>
        <button class="rm" type="button" data-rm="${esc(p.slug)}" aria-label="Remover ${esc(p.name)}">${icon.close}</button>
      </li>`;
    }).join('') : `<li class="empty-q"><b>Sua lista está vazia</b><p>Toque em <b>+ Orçar</b> nos produtos para juntar vários itens e pedir o preço de tudo numa mensagem só.</p></li>`;
    document.querySelectorAll('[data-quote-on]').forEach(e => e.hidden = !n);
    document.getElementById('quoteSend').href = wa(this.message());
  },
};

/* ---------- aberto ou fechado agora ----------
   Lê os horários do texto cadastrado no admin ("Segunda a sexta, das 08:00 às 12:00 e das 13:30 às 18:00").
   Se o texto fugir desse formato, simplesmente não mostra o aviso. */
function openNow(now = new Date(new Date().toLocaleString('en-US', { timeZone:'America/Sao_Paulo' }))) {
  const t = norm(C.horario), spans = [...t.matchAll(/(\d{1,2})[:h](\d{2})?\s*(?:as|a|ate)\s*(\d{1,2})[:h](\d{2})?/g)];
  if (!spans.length || !/segunda a (sexta|sabado)/.test(t) || (t.match(/sabado|domingo/g) || []).length > 1) return null;
  const last = t.includes('segunda a sabado') ? 6 : 5, d = now.getDay(), m = now.getHours() * 60 + now.getMinutes();
  return d >= 1 && d <= last && spans.some(([, h1, m1, h2, m2]) => m >= h1 * 60 + +(m1 || 0) && m < h2 * 60 + +(m2 || 0));
}
function statusHTML() {
  const on = openNow();
  return on === null ? '' : `<span class="open-now${on ? ' on' : ''}"><i></i>${on ? 'Atendendo agora' : 'Fora do horário: deixe sua mensagem'}</span>`;
}

/* ---------- layout compartilhado ---------- */
const NAV = [
  ['inicio','index.html','Início'],
  ['catalogo','catalogo.html','Produtos'],
  ['maquinas','maquinas.html','Máquinas'],
  ['sobre','sobre.html','Sobre'],
  ['contato','contato.html','Contato'],
];
const navLinks = NAV.map(([k, h, t]) => `<a href="${h}"${k === page ? ' class="active" aria-current="page"' : ''}>${t}</a>`).join('');
let searchId = 0;
const searchForm = ph => `<form class="search" role="search" action="catalogo.html" method="get">
      <input type="search" name="q" placeholder="${ph}" aria-label="Buscar produtos" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="sug${++searchId}" value="${esc(page === 'catalogo' ? (param('q') || '') : '')}">
      <button aria-label="Buscar">${icon.search}</button>
      <div class="sug" id="sug${searchId}" role="listbox" aria-label="Sugestões" hidden></div>
    </form>`;
const quoteBtn = `<button class="quote-btn" type="button" data-open-quote aria-label="Abrir lista de orçamento">${icon.list}<span class="quote-txt">Orçamento</span><span class="quote-count" hidden>0</span></button>`;

const headerSlot = document.getElementById('site-header');
if (headerSlot) {
  const topItems = Object.entries(CATS).map(([s, n]) => `<a href="${catUrl(s)}">${esc(n.toUpperCase())}</a><span aria-hidden="true"></span>`).join('');
  /* as cópias que fazem a faixa rodar sem fim ficam fora do teclado e do leitor de tela */
  const topCopy = topItems.replace(/<a /g, '<a tabindex="-1" aria-hidden="true" ');
  headerSlot.outerHTML = `
<a class="skip" href="#main">Pular para o conteúdo</a>
<div class="topbar"><div class="track">${topItems}${topCopy.repeat(3)}</div></div>
<header class="header" id="header">
  <div class="wrap">
    <a class="logo" href="index.html" aria-label="FeFER, página inicial">
      <img src="https://feferferramentas.com.br/wp-content/uploads/2023/06/Logo-4cm-completa.png" alt="FeFER Ferramentas para Usinagem" width="236" height="94">
    </a>
    <nav class="nav" aria-label="Principal">${navLinks}</nav>
    ${searchForm('O que você procura?')}
    <button class="menu-btn search-btn" id="searchBtn" type="button" aria-label="Buscar produtos" aria-controls="mobileNav">${icon.search}</button>
    ${quoteBtn}
    <a class="btn btn--green btn--sm header-cta" data-fill href="${wa('Olá! Gostaria de falar com um especialista da FeFER.')}" target="_blank" rel="noopener" aria-label="Fale com um especialista pelo WhatsApp">${icon.wa.replace('<svg', '<svg class="wa-ico"')}<span>Fale com um especialista</span></a>
    <button class="menu-btn" id="menuBtn" aria-label="Abrir menu" aria-expanded="false" aria-controls="mobileNav">
      <span class="burger" aria-hidden="true"><i></i><i></i><i></i></span>
    </button>
  </div>
  <div class="mobile-nav" id="mobileNav" inert><div class="wrap">
    ${searchForm('Buscar ferramenta, marca ou código')}
    <nav class="m-links" aria-label="Menu">${navLinks}</nav>
    <p class="m-title">Categorias</p>
    <div class="m-cats">${Object.entries(CATS).map(([s, n]) => `<a href="${catUrl(s)}">${esc(n)}</a>`).join('')}</div>
    <a class="btn btn--green" href="${wa('Olá! Gostaria de falar com um especialista da FeFER.')}" target="_blank" rel="noopener">${icon.wa} Fale com um especialista</a>
  </div></div>
</header>`;
}

/* chamada final amarela, com texto próprio de cada página */
/* engrenagem do fundo da faixa amarela: 12 dentes, friso, 6 janelas e cubo */
const ctaGear = '<svg class="gear" viewBox="0 0 200 200" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M88.31 17.83L91.38 3.38A97 97 0 0 1 108.62 3.38L111.69 17.83A83 83 0 0 1 130.96 22.99L130.96 22.99L140.84 12.02A97 97 0 0 1 155.78 20.64L151.21 34.68A83 83 0 0 1 165.32 48.79L165.32 48.79L179.36 44.22A97 97 0 0 1 187.98 59.16L177.01 69.04A83 83 0 0 1 182.17 88.31L182.17 88.31L196.62 91.38A97 97 0 0 1 196.62 108.62L182.17 111.69A83 83 0 0 1 177.01 130.96L177.01 130.96L187.98 140.84A97 97 0 0 1 179.36 155.78L165.32 151.21A83 83 0 0 1 151.21 165.32L151.21 165.32L155.78 179.36A97 97 0 0 1 140.84 187.98L130.96 177.01A83 83 0 0 1 111.69 182.17L111.69 182.17L108.62 196.62A97 97 0 0 1 91.38 196.62L88.31 182.17A83 83 0 0 1 69.04 177.01L69.04 177.01L59.16 187.98A97 97 0 0 1 44.22 179.36L48.79 165.32A83 83 0 0 1 34.68 151.21L34.68 151.21L20.64 155.78A97 97 0 0 1 12.02 140.84L22.99 130.96A83 83 0 0 1 17.83 111.69L17.83 111.69L3.38 108.62A97 97 0 0 1 3.38 91.38L17.83 88.31A83 83 0 0 1 22.99 69.04L22.99 69.04L12.02 59.16A97 97 0 0 1 20.64 44.22L34.68 48.79A83 83 0 0 1 48.79 34.68L48.79 34.68L44.22 20.64A97 97 0 0 1 59.16 12.02L69.04 22.99A83 83 0 0 1 88.31 17.83ZM175 100A75 75 0 1 0 25 100A75 75 0 1 0 175 100ZM172.5 100A72.5 72.5 0 1 0 27.5 100A72.5 72.5 0 1 0 172.5 100ZM107.24 43.46Q108 37.51 113.91 38.55A63 63 0 0 1 146.26 57.23Q150.12 61.83 145.34 65.46L128.04 72.89Q123.73 77.06 119.19 73.15A33 33 0 0 0 113.66 69.96Q108 67.98 109.45 62.16ZM152.58 78Q158.12 75.68 160.17 81.32A63 63 0 0 1 160.17 118.68Q158.12 124.32 152.58 122L137.49 110.73Q131.73 109.08 132.85 103.19A33 33 0 0 0 132.85 96.81Q131.73 90.92 137.49 89.27ZM145.34 134.54Q150.12 138.17 146.26 142.77A63 63 0 0 1 113.91 161.45Q108 162.49 107.24 156.54L109.45 137.84Q108 132.02 113.66 130.04A33 33 0 0 0 119.19 126.85Q123.73 122.94 128.04 127.11ZM92.76 156.54Q92 162.49 86.09 161.45A63 63 0 0 1 53.74 142.77Q49.88 138.17 54.66 134.54L71.96 127.11Q76.27 122.94 80.81 126.85A33 33 0 0 0 86.34 130.04Q92 132.02 90.55 137.84ZM47.42 122Q41.88 124.32 39.83 118.68A63 63 0 0 1 39.83 81.32Q41.88 75.68 47.42 78L62.51 89.27Q68.27 90.92 67.15 96.81A33 33 0 0 0 67.15 103.19Q68.27 109.08 62.51 110.73ZM54.66 65.46Q49.88 61.83 53.74 57.23A63 63 0 0 1 86.09 38.55Q92 37.51 92.76 43.46L90.55 62.16Q92 67.98 86.34 69.96A33 33 0 0 0 80.81 73.15Q76.27 77.06 71.96 72.89ZM124 100A24 24 0 1 0 76 100A24 24 0 1 0 124 100ZM121 100A21 21 0 1 0 79 100A21 21 0 1 0 121 100ZM113 100A13 13 0 1 0 87 100A13 13 0 1 0 113 100Z"/></svg>';
const ctaSlot = document.getElementById('site-cta');
if (ctaSlot) {
  const k = ctaSlot.dataset.cta || page;
  const t = (SITE.chamadas || {})[k] || (SITE.chamadas || {}).inicio || {};
  ctaSlot.outerHTML = `
<section class="cta">
  ${ctaGear}
  <div class="wrap">
    <h2 data-reveal>${mark(t.titulo)}</h2>
    <div class="cta-actions" data-reveal>
      <a class="btn btn--dark" data-fill href="${wa(t.mensagem)}" target="_blank" rel="noopener">${esc(t.botao)}</a>
      ${t.botao2 ? `<a class="btn btn--line-dark" data-fill="y" href="${esc(t.link2)}">${esc(t.botao2)}</a>` : ''}
    </div>
  </div>
</section>`;
}

const footerSlot = document.getElementById('site-footer');
if (footerSlot) {
  footerSlot.outerHTML = `
<footer class="footer">
  <div class="wrap">
    <div class="grid">
      <div>
        <a class="logo-f" href="index.html" aria-label="FeFER, página inicial"><img src="assets/logo-fefer-negativo.png" alt="FeFER Ferramentas para Usinagem" width="489" height="204"></a>
        <a href="mailto:${esc(C.email)}">${esc(C.email)}</a>
        <a href="contato.html">${esc(C.endereco)}<br>${esc(C.cidade)}, ${esc(C.cep)}</a>
      </div>
      <div>
        <h3>Navegação</h3>
        ${NAV.map(([, h, t]) => `<a href="${h}">${t}</a>`).join('')}
      </div>
      <div class="f-cats">
        <h3>Categorias</h3>
        <div>${Object.entries(CATS).map(([s, n]) => `<a href="${catUrl(s)}">${esc(n)}</a>`).join('')}</div>
      </div>
      <div>
        <h3>Precisa de ajuda?</h3>
        <a class="phone" href="${wa()}" target="_blank" rel="noopener">${esc(C.telefone)}</a>
        <p class="f-hours">${esc(C.horario)}</p>
        ${statusHTML()}
        <div class="social">
          ${C.instagram ? `<a href="${esc(C.instagram)}" target="_blank" rel="noopener" aria-label="Instagram" data-fill="y"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg></a>` : ''}
          ${C.facebook ? `<a href="${esc(C.facebook)}" target="_blank" rel="noopener" aria-label="Facebook" data-fill="y"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 9V7c0-.8.5-1 1-1h2V3h-3c-2.8 0-3.5 2-3.5 3.5V9H8v3h2.5v9H14v-9h2.6l.4-3z"/></svg></a>` : ''}
          <a href="${wa()}" target="_blank" rel="noopener" aria-label="WhatsApp" data-fill="y">${icon.wa}</a>
        </div>
      </div>
    </div>
    <div class="legal">
      <span>Fefer Comercial e Distribuidora de Produtos LTDA © ${new Date().getFullYear()}. Todos os direitos reservados. CNPJ 35.063.488/0001-80</span>
      <span class="credit">Site feito por <a href="https://divinadigital.github.io/divina-digital-site" target="_blank" rel="noopener">Divina Digital</a></span>
    </div>
  </div>
</footer>
<a class="wa" href="${wa('Olá! Vim pelo site da FeFER.')}" target="_blank" rel="noopener" aria-label="Falar no WhatsApp">${icon.wa}</a>
<div class="quote-drawer" id="quoteDrawer" role="dialog" aria-modal="true" aria-labelledby="quoteTitle" hidden>
  <div class="qd-backdrop" data-close-quote></div>
  <div class="qd-panel">
    <div class="qd-head">
      <h2 id="quoteTitle">Lista de orçamento</h2>
      <button class="qd-close" type="button" data-close-quote aria-label="Fechar">${icon.close}</button>
    </div>
    <p class="qd-sub">Monte sua lista e envie tudo numa mensagem só pelo WhatsApp.</p>
    <ul class="qd-list" id="quoteList"></ul>
    <div class="qd-foot">
      <div data-quote-on hidden>
        <label class="qd-obs" for="quoteObs">Observação <small>(opcional)</small></label>
        <textarea id="quoteObs" rows="2" maxlength="400" placeholder="Ex.: preciso até sexta, entrega em Içara"></textarea>
      </div>
      <a class="btn btn--solid" data-fill id="quoteSend" data-quote-on href="#" target="_blank" rel="noopener" hidden>${icon.wa.replace('<svg', '<svg width="18" height="18"')} Enviar pedido</a>
      <a class="btn btn--line-dark" data-fill="y" href="catalogo.html" data-keep-browsing>Continuar escolhendo</a>
      <button class="qd-clear" type="button" data-clear-quote data-quote-on hidden>Esvaziar lista</button>
    </div>
  </div>
</div>`;
}

/* ---------- preenchimento direcional ----------
   data-fill        → entra e sai pelo lado mais próximo do cursor
   data-fill="x"    → sempre da esquerda para a direita
   data-fill="y"    → sempre de cima para baixo                          */
const OFF = { left:'-101%,0', right:'101%,0', top:'0,-101%', bottom:'0,101%' };
function edge(el, e) {
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  const d = { left:x, right:1 - x, top:y, bottom:1 - y };
  return Object.keys(d).reduce((a, b) => d[a] < d[b] ? a : b);
}
function initFill(root = document) {
  root.querySelectorAll('[data-fill]:not([data-fill-ready])').forEach(el => {
    el.dataset.fillReady = '';
    let fill = el.querySelector(':scope > .fill');
    if (!fill) { fill = document.createElement('span'); fill.className = 'fill'; fill.setAttribute('aria-hidden', 'true'); el.prepend(fill); }
    const mode = el.dataset.fill;
    const set = (from, to, animate) => {
      fill.style.transition = 'none';
      if (from) fill.style.transform = `translate3d(${OFF[from]},0)`;
      if (!animate) return;
      fill.getBoundingClientRect();
      fill.style.transition = 'transform .55s cubic-bezier(.65,0,.35,1)';
      fill.style.transform = to ? `translate3d(${OFF[to]},0)` : 'translate3d(0,0,0)';
    };
    set(mode === 'y' ? 'top' : 'left', null, false);
    el.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch') return;
      set(mode === 'x' ? 'left' : mode === 'y' ? 'top' : edge(el, e), null, true);
      el.classList.add('is-filled');
    });
    el.addEventListener('pointerleave', e => {
      if (e.pointerType === 'touch') return;
      set(null, mode === 'x' ? 'right' : mode === 'y' ? 'bottom' : edge(el, e), true);
      el.classList.remove('is-filled');
    });
    el.addEventListener('focusin', () => { if (el.matches(':focus-visible')) { set(mode === 'y' ? 'top' : 'left', null, true); el.classList.add('is-filled'); } });
    el.addEventListener('focusout', () => { if (!el.classList.contains('is-filled')) return; set(null, mode === 'y' ? 'bottom' : 'right', true); el.classList.remove('is-filled'); });
  });
}

/* ---------- inclinação suave nos cards de produto ---------- */
function initTilt(root = document) {
  if (reduce || !matchMedia('(hover:hover)').matches) return;
  root.querySelectorAll('.prod:not([data-tilt])').forEach(p => {
    p.dataset.tilt = '';
    p.addEventListener('pointermove', e => {
      const r = p.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      p.style.setProperty('--mx', x + 'px'); p.style.setProperty('--my', y + 'px');
      p.style.transform = `perspective(900px) rotateX(${((y / r.height) - .5) * -5}deg) rotateY(${((x / r.width) - .5) * 5}deg) translateY(-4px)`;
    });
    p.addEventListener('pointerleave', () => {
      if (M) M.animate(p, { transform:'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)' }, { duration:.6, ease });
      else p.style.transform = '';
    });
  });
}

/* ---------- divide um título em palavras com máscara ---------- */
function splitWords(node) {
  [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(t => {
        if (!t) return;
        if (/^\s+$/.test(t)) { frag.append(' '); return; }
        const w = document.createElement('span'); w.className = 'word';
        const i = document.createElement('span'); i.textContent = t; w.append(i); frag.append(w);
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1 && n.tagName !== 'BR') {
      const w = document.createElement('span'); w.className = 'word';
      const i = document.createElement('span'); n.replaceWith(w); w.append(i); i.append(n);
    }
  });
  return node.querySelectorAll('.word>span');
}

/* ---------- animações de entrada ----------
   Cada elemento é observado sozinho: o que já está na tela anima logo ao abrir,
   o resto anima quando aparecer. Elementos que entram juntos ganham um pequeno escalonamento. */
let queue = [], qTimer = null;
function flush() {
  const els = queue; queue = []; qTimer = null;
  els.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left);
  M.animate(els, { opacity:[0,1], y:[32,0], filter:['blur(6px)','blur(0px)'] }, { delay:M.stagger(.055), duration:.75, ease });
}
function reveal(items) {
  items = [...items];
  if (!items.length) return;
  if (!M || reduce) { items.forEach(e => e.style.opacity = 1); return; }
  queue.push(...items);
  if (!qTimer) qTimer = requestAnimationFrame(flush);
}
function initReveal(root = document) {
  const els = [...root.querySelectorAll('[data-reveal]:not([data-revealed])')];
  els.forEach(el => el.dataset.revealed = '');
  if (!M || reduce) return els.forEach(e => e.style.opacity = 1);
  els.forEach(el => M.inView(el, () => reveal([el]), { amount:0, margin:'0px 0px -6% 0px' }));
}
function heroIntro() {
  const h1 = document.querySelector('[data-split]');
  if (h1) {
    const words = splitWords(h1); h1.classList.add('split-on');
    if (M && !reduce) M.animate(words, { y:['110%','0%'], rotate:[6,0] }, { delay:M.stagger(.07, { startDelay:.1 }), duration:.9, ease });
  }
}
function countUp(el) {
  const to = +el.dataset.count;
  if (!M || reduce) { el.textContent = to; return; }
  M.animate(0, to, { duration:1.8, ease:[0.16, 1, 0.3, 1], onUpdate:v => el.textContent = Math.round(v) });
}

/* ---------- topo + menu ---------- */
function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;
  const onScroll = () => header.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, { passive:true }); onScroll();
  const btn = document.getElementById('menuBtn'), nav = document.getElementById('mobileNav');
  const setMenu = (open, focus) => {
    if (open === nav.classList.contains('open')) { if (open && focus) focus.focus(); return; }
    btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    btn.classList.toggle('open', open); nav.inert = !open; document.documentElement.classList.toggle('menu-open', open);
    if (!M || reduce) { nav.classList.toggle('open', open); if (focus) focus.focus(); return; }
    if (open) {
      nav.classList.add('open'); const h = nav.offsetHeight; nav.style.height = '0px';
      if (focus) focus.focus({ preventScroll:true });
      M.animate(nav, { height:[0, h] }, { duration:.4, ease }).then(() => { if (nav.classList.contains('open')) nav.style.height = ''; });
      M.animate(nav.querySelectorAll('.m-links a,.m-cats a,.btn'), { opacity:[0,1], y:[10,0] }, { delay:M.stagger(.02, { startDelay:.06 }), duration:.35, ease });
    } else M.animate(nav, { height:[nav.offsetHeight, 0] }, { duration:.3, ease }).then(() => { nav.classList.remove('open'); nav.style.height = ''; });
  };
  btn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.getElementById('searchBtn').addEventListener('click', () => setMenu(true, nav.querySelector('.search input')));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); } });
  document.addEventListener('pointerdown', e => { if (nav.classList.contains('open') && !header.contains(e.target)) setMenu(false); });
  FEFER.closeMenu = () => setMenu(false);
}

/* ---------- sugestões enquanto digita (topo e menu do celular) ---------- */
function initSearch() {
  document.querySelectorAll('.search').forEach(form => {
    const input = form.q, box = form.querySelector('.sug');
    let opts = [], at = -1, t;
    const close = () => { box.hidden = true; input.setAttribute('aria-expanded', false); input.removeAttribute('aria-activedescendant'); at = -1; };
    const pick = i => {
      at = i; opts.forEach((o, k) => o.setAttribute('aria-selected', k === i));
      if (i >= 0) { input.setAttribute('aria-activedescendant', opts[i].id); opts[i].scrollIntoView({ block:'nearest' }); } else input.removeAttribute('aria-activedescendant');
    };
    const paint = () => {
      const q = input.value.trim(), n = norm(q);
      if (n.length < 2) return close();
      const res = search(q), cats = Object.entries(CATS).filter(([, c]) => norm(c).includes(n.replace(/s$/, ''))).slice(0, 2);
      box.innerHTML = cats.map(([s, c]) => `<a class="sug-cat" role="option" tabindex="-1" href="${catUrl(s)}">Categoria <b>${esc(c)}</b><small>${countByCat[s] || 0}</small></a>`).join('') +
        res.slice(0, 5).map(p => { const im = p.img[0] || {}; return `<a role="option" tabindex="-1" href="${productUrl(p)}"><img src="${esc(im.t || im.s)}" alt="" width="44" height="44"><span>${esc(p.name)}<small>${esc(CATS[p.cat] || '')}</small></span></a>`; }).join('') +
        (res.length ? `<a class="sug-all" role="option" tabindex="-1" href="catalogo.html?q=${encodeURIComponent(q)}">${res.length === 1 ? 'Ver no catálogo' : `Ver os ${res.length} resultados`} ${icon.arrow}</a>`
          : `<a class="sug-all" role="option" tabindex="-1" href="${wa(`Olá! Procuro: ${q}. Vocês trabalham com esse item?`)}" target="_blank" rel="noopener">Nada no catálogo. Perguntar no WhatsApp ${icon.arrow}</a>`);
      opts = [...box.children]; opts.forEach((o, i) => { o.id = `${box.id}-${i}`; o.setAttribute('aria-selected', false); });
      at = -1; box.hidden = false; input.setAttribute('aria-expanded', true);
    };
    input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(paint, 110); });
    input.addEventListener('focus', () => { if (input.value.trim() && page !== 'catalogo') paint(); });
    input.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !box.hidden) { e.stopPropagation(); close(); return; }
      if (box.hidden) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); pick((at + 1) % opts.length); }
      if (e.key === 'ArrowUp') { e.preventDefault(); pick(at <= 0 ? opts.length - 1 : at - 1); }
      if (e.key === 'Enter' && at >= 0) { e.preventDefault(); opts[at].click(); }
    });
    form.addEventListener('submit', () => { clearTimeout(t); close(); });
    form.addEventListener('focusout', e => { if (!form.contains(e.relatedTarget)) setTimeout(close, 120); });
  });
}

/* ---------- gaveta da lista de orçamento ---------- */
let openQuote = () => {};
function initQuote() {
  const dr = document.getElementById('quoteDrawer');
  if (!dr) return;
  const panel = dr.querySelector('.qd-panel');
  const root = document.documentElement, obs = document.getElementById('quoteObs');
  obs.value = Quote.obs;
  obs.addEventListener('input', () => { Quote.obs = obs.value; store.set('fefer-orcamento-obs', obs.value); document.getElementById('quoteSend').href = wa(Quote.message()); });
  let last = null;
  const open = () => {
    if (!dr.hidden) return;
    last = document.activeElement; Quote.render(); dr.hidden = false; root.classList.add('list-open'); hideToast();
    root.style.paddingRight = (innerWidth - root.clientWidth) + 'px'; root.style.overflow = 'hidden';
    if (M && !reduce) { M.animate(panel, { x:['100%','0%'] }, { duration:.5, ease }); M.animate(dr.querySelector('.qd-backdrop'), { opacity:[0,1] }, { duration:.3 }); }
    dr.querySelector('.qd-close').focus();
  };
  const close = () => {
    const done = () => { dr.hidden = true; root.classList.remove('list-open'); root.style.overflow = root.style.paddingRight = ''; last && last.isConnected && last.focus(); };
    if (M && !reduce) M.animate(panel, { x:['0%','100%'] }, { duration:.35, ease }).then(done); else done();
  };
  openQuote = open;
  document.addEventListener('click', e => {
    const q = e.target.closest('[data-quote]'); if (q) { e.preventDefault(); Quote.toggle(q.dataset.quote); return; }
    if (e.target.closest('[data-open-quote]')) return open();
    if (e.target.closest('[data-close-quote]')) return close();
    const rm = e.target.closest('[data-rm]'); if (rm) { Quote.remove(rm.dataset.rm); Quote.save(); Quote.sync(); dr.querySelector('.qd-close').focus(); return; }
    if (e.target.closest('[data-clear-quote]')) { Quote.remove(); Quote.save(); Quote.sync(); dr.querySelector('.qd-close').focus(); return; }
    /* quem já está no catálogo só fecha a lista, sem recarregar a página */
    if (e.target.closest('[data-keep-browsing]') && ['catalogo', 'maquinas'].includes(page) && !param('p')) { e.preventDefault(); return close(); }
    const qb = e.target.closest('[data-q]');
    if (qb) { const it = Quote.items.find(i => i.slug === qb.dataset.s); if (it) { it.qtd = Math.max(1, it.qtd + +qb.dataset.q); Quote.save(); } }
  });
  dr.addEventListener('change', e => {
    const f = e.target.closest('[data-qtd]'); if (!f) return;
    const it = Quote.items.find(i => i.slug === f.dataset.qtd);
    if (it) { it.qtd = Math.min(9999, Math.max(1, Math.round(+f.value) || 1)); Quote.save(); }
  });
  document.addEventListener('keydown', e => {
    if (dr.hidden) return;
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab') return;
    /* o Tab fica preso dentro da lista enquanto ela está aberta */
    const f = [...dr.querySelectorAll('a[href],button,input,textarea')].filter(x => x.offsetParent);
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
  });
  /* lista igual em todas as abas abertas */
  addEventListener('storage', e => { if (e.key === 'fefer-orcamento') { Quote.items = store.get('fefer-orcamento', []); Quote.render(); Quote.sync(); } });
  Quote.render();
}

/* ---------- aviso rápido ---------- */
let toastAnim, toastT, hideToast = () => {};
function toast(msg, action) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  clearTimeout(toastT); toastAnim && toastAnim.stop();
  t.innerHTML = `<span>${esc(msg)}</span>`;
  const hide = () => { t.classList.remove('on'); if (M && !reduce) toastAnim = M.animate(t, { opacity:0, y:8 }, { duration:.25 }); else t.style.opacity = 0; };
  hideToast = hide;
  if (action) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = action.label;
    b.addEventListener('click', () => { hide(); action.run(); }); t.append(b);
  }
  t.classList.add('on');
  if (M && !reduce) toastAnim = M.animate(t, { opacity:[0,1], y:[16,0] }, { duration:.3, ease }); else t.style.opacity = 1;
  toastT = setTimeout(hide, action ? 4500 : 2400);
}

/* ---------- dados da empresa para o Google ---------- */
function initSchema() {
  const s = document.createElement('script'); s.type = 'application/ld+json';
  s.textContent = JSON.stringify({ '@context':'https://schema.org', '@type':'HardwareStore', name:'FeFER Ferramentas para Usinagem', telephone:'+' + (C.whatsapp || ''), email:C.email,
    address:{ '@type':'PostalAddress', streetAddress:C.endereco, addressLocality:(C.cidade || '').split(',')[0], addressRegion:'SC', postalCode:C.cep, addressCountry:'BR' },
    geo: C.lat ? { '@type':'GeoCoordinates', latitude:C.lat, longitude:C.lng } : undefined, sameAs:[C.instagram, C.facebook].filter(Boolean) });
  document.head.append(s);
}

function enhance(root = document) { initFill(root); initTilt(root); initReveal(root); }

window.FEFER = { specs, lead, format, tidy, thumb, bannerSet, search, BRANDS, ORDER, isPromo, clip, plain, statusHTML, openQuote: () => openQuote(), M, reduce, ease, SITE, C, CATS, PRODUCTS, countByCat, esc, mark, norm, param, wa, productUrl, catUrl, card, icon,
  enhance, initFill, initTilt, reveal, splitWords, countUp, toast, Quote, store };

const boot = () => { initHeader(); initSearch(); initSchema(); initQuote(); heroIntro(); enhance(document); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
