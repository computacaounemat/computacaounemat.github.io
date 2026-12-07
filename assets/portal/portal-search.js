/* Busca Unificada (⌘K / Ctrl+K) + Fallback para Assistente BCC Digital */
(function () {
  if (typeof window === 'undefined' || window.__bccSearchReady) return;
  window.__bccSearchReady = true;

  var scriptEl = document.currentScript || document.querySelector('script[src*="portal-search.js"]');
  var prefix = '../';
  if (scriptEl && scriptEl.getAttribute('src')) {
    var src = scriptEl.getAttribute('src');
    prefix = src.indexOf('./assets/') === 0 ? './' : '../';
  }

  var css = [
    '.bcc-search-fab{position:fixed;bottom:86px;right:20px;z-index:990;background:#121820;color:#f8fafc;border:1px solid #334155;border-radius:999px;padding:10px 14px;font:700 13px system-ui,-apple-system,sans-serif;cursor:pointer;box-shadow:0 8px 22px rgba(0,0,0,.45);display:inline-flex;align-items:center;gap:8px}',
    '.bcc-search-fab:hover{border-color:#009EE0;color:#7dd3fc}',
    '.bcc-search-kbd{background:#1e293b;border:1px solid #475569;border-radius:6px;padding:1px 6px;font-size:11px;color:#cbd5e1}',
    '.bcc-search-backdrop{display:none;position:fixed;inset:0;z-index:1200;background:rgba(2,6,23,.78);backdrop-filter:blur(4px);align-items:flex-start;justify-content:center;padding:72px 16px 24px}',
    '.bcc-search-backdrop.is-open{display:flex}',
    '.bcc-search-dialog{width:min(640px,100%);background:#0f172a;border:1px solid #334155;border-radius:16px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.6)}',
    '.bcc-search-head{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid #1e293b}',
    '.bcc-search-input{flex:1;background:transparent;border:0;color:#f8fafc;font:16px system-ui,-apple-system,sans-serif;outline:none}',
    '.bcc-search-list{max-height:380px;overflow-y:auto;padding:8px}',
    '.bcc-search-item{display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;text-decoration:none;color:#e2e8f0;font:600 14px system-ui,-apple-system,sans-serif}',
    '.bcc-search-item:hover,.bcc-search-item:focus-visible{background:#1e293b;color:#38bdf8;outline:none}',
    '.bcc-search-foot{padding:10px 14px;border-top:1px solid #1e293b;display:flex;justify-content:space-between;align-items:center;font:12px system-ui,-apple-system,sans-serif;color:#94a3b8}',
  ].join('');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'bcc-search-fab';
  fab.setAttribute('aria-label', 'Buscar no Portal BCC (Ctrl+K)');
  var fabTxt = document.createElement('span');
  fabTxt.textContent = 'Buscar';
  var fabKbd = document.createElement('span');
  fabKbd.className = 'bcc-search-kbd';
  fabKbd.textContent = '⌘K';
  fab.append(fabTxt, fabKbd);

  var backdrop = document.createElement('div');
  backdrop.className = 'bcc-search-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', 'Busca rápida do Portal BCC');

  var dialog = document.createElement('div');
  dialog.className = 'bcc-search-dialog';
  var head = document.createElement('div');
  head.className = 'bcc-search-head';
  var input = document.createElement('input');
  input.className = 'bcc-search-input';
  input.type = 'search';
  input.placeholder = 'Busque disciplinas, normas, horários, estágio, TCC, parcerias...';
  var closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = 'Esc';
  closeBtn.className = 'bcc-search-kbd';
  closeBtn.style.cursor = 'pointer';
  head.append(input, closeBtn);

  var list = document.createElement('div');
  list.className = 'bcc-search-list';

  var foot = document.createElement('div');
  foot.className = 'bcc-search-foot';
  var footInfo = document.createElement('span');
  footInfo.textContent = 'Navegação rápida do Portal BCC UNEMAT';
  var aiLink = document.createElement('a');
  aiLink.href = 'https://ialxnder.fly.dev/mural/assistente';
  aiLink.target = '_blank';
  aiLink.rel = 'noopener noreferrer';
  aiLink.style.color = '#8DC63F';
  aiLink.style.fontWeight = '700';
  aiLink.textContent = 'Perguntar ao Assistente BCC Digital ↗';
  foot.append(footInfo, aiLink);

  dialog.append(head, list, foot);
  backdrop.appendChild(dialog);
  document.body.append(fab, backdrop);

  var indexCache = null;

  function resolveHref(u) {
    if (!u || /^https?:\/\//i.test(u)) return u;
    if (u === './') return prefix;
    return prefix + u.replace(/^\.\//, '');
  }

  function renderItems(q) {
    var items = indexCache || [];
    var term = (q || '').trim().toLowerCase();
    var hits = term
      ? items.filter(function (it) {
          return (it.title + ' ' + (it.tags || '')).toLowerCase().indexOf(term) !== -1;
        })
      : items.slice(0, 10);
    list.replaceChildren();
    if (!hits.length) {
      var fallback = document.createElement('a');
      fallback.className = 'bcc-search-item';
      fallback.href = 'https://ialxnder.fly.dev/mural/assistente';
      fallback.target = '_blank';
      fallback.rel = 'noopener noreferrer';
      fallback.textContent = 'Nenhum atalho exato — perguntar ao Assistente BCC Digital sobre "' + (q || '') + '" ↗';
      list.appendChild(fallback);
      return;
    }
    hits.slice(0, 12).forEach(function (it) {
      var a = document.createElement('a');
      a.className = 'bcc-search-item';
      a.href = resolveHref(it.url);
      if (/^https?:\/\//i.test(it.url)) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      var titleSpan = document.createElement('span');
      titleSpan.textContent = it.title;
      var arrow = document.createElement('span');
      arrow.textContent = /^https?:\/\//i.test(it.url) ? '↗' : '→';
      a.append(titleSpan, arrow);
      list.appendChild(a);
    });
  }

  function openSearch() {
    backdrop.classList.add('is-open');
    if (!indexCache) {
      fetch(prefix + 'data/search-index.json')
        .then(function (r) { return r.json(); })
        .then(function (arr) { indexCache = Array.isArray(arr) ? arr : []; renderItems(input.value); })
        .catch(function () { indexCache = []; renderItems(input.value); });
    } else {
      renderItems(input.value);
    }
    setTimeout(function () { input.focus(); }, 20);
  }

  function closeSearch() {
    backdrop.classList.remove('is-open');
  }

  fab.addEventListener('click', openSearch);
  closeBtn.addEventListener('click', closeSearch);
  backdrop.addEventListener('click', function (ev) { if (ev.target === backdrop) closeSearch(); });
  input.addEventListener('input', function () { renderItems(input.value); });
  list.addEventListener('click', function (ev) {
    if (typeof window.gtag !== 'function') return;
    var item = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('a.bcc-search-item') : null;
    if (!item) return;
    var termo = (input.value || '').trim().slice(0, 80);
    var destino = (item.getAttribute('href') || '').trim();
    var semResultado = (item.textContent || '').indexOf('Nenhum atalho exato') !== -1;
    window.gtag('event', 'busca_portal', {
      termo_busca: termo || '(vazio)',
      destino: destino,
      sem_resultado: semResultado
    });
  });
  document.addEventListener('keydown', function (ev) {
    if ((ev.metaKey || ev.ctrlKey) && (ev.key === 'k' || ev.key === 'K')) {
      ev.preventDefault();
      if (backdrop.classList.contains('is-open')) closeSearch();
      else openSearch();
    } else if (ev.key === 'Escape' && backdrop.classList.contains('is-open')) {
      closeSearch();
    }
  });
})();
