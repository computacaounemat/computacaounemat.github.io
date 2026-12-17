/* Widget flutuante do Assistente de Voz BCC Digital / C-3A para o portal oficial */
(function () {
  if (window.__alxVoiceWidgetMounted) return;
  window.__alxVoiceWidgetMounted = true;
  function mount() {
    if (document.getElementById("alx-voice-fab")) return;
    var wrap = document.createElement("div");
    wrap.innerHTML = "<style>\n.alx-voice-fab {\n  position: fixed;\n  right: 20px;\n  bottom: calc(20px + env(safe-area-inset-bottom, 0px));\n  z-index: 950;\n  box-sizing: border-box;\n  display: inline-flex;\n  align-items: center;\n  gap: 10px;\n  padding: 12px 18px;\n  border-radius: 999px;\n  background: linear-gradient(135deg, #009ee0, #0284c7);\n  color: #ffffff;\n  text-decoration: none;\n  font-family: system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif;\n  font-weight: 700;\n  font-size: 0.92rem;\n  line-height: 1.2;\n  box-shadow: 0 12px 30px rgba(0, 158, 224, 0.38);\n  border: 1px solid rgba(255, 255, 255, 0.22);\n  cursor: pointer;\n  transition: transform 0.2s ease, box-shadow 0.2s ease;\n}\n.alx-voice-fab:hover {\n  transform: translateY(-2px);\n  box-shadow: 0 16px 36px rgba(0, 158, 224, 0.5);\n  color: #ffffff;\n}\n.alx-voice-fab:focus-visible,\n.alx-fab-orb:focus-visible,\n.alx-fab-voice-opt:focus-visible,\n.alx-fab-close:focus-visible {\n  outline: 2px solid #8dc63f;\n  outline-offset: 2px;\n}\n.alx-voice-popover {\n  position: fixed;\n  right: 20px;\n  bottom: calc(78px + env(safe-area-inset-bottom, 0px));\n  z-index: 955;\n  width: min(360px, calc(100vw - 28px));\n  background: #0f141a;\n  color: #f1f5f9;\n  border: 1px solid rgba(255, 255, 255, 0.14);\n  border-radius: 18px;\n  padding: 14px 16px;\n  box-shadow: 0 22px 54px rgba(0, 0, 0, 0.58), 0 0 28px rgba(0, 158, 224, 0.18);\n  font-family: system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif;\n  display: none;\n  flex-direction: column;\n  gap: 10px;\n}\n.alx-voice-popover.open {\n  display: flex;\n}\n.alx-fab-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n}\n.alx-fab-brand {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  min-width: 0;\n}\n.alx-fab-orb {\n  position: relative;\n  width: 46px;\n  height: 46px;\n  border-radius: 50%;\n  background: radial-gradient(circle at 32% 28%, #162433 0%, #0b1118 72%);\n  border: 1.5px solid rgba(0, 158, 224, 0.5);\n  display: grid;\n  place-items: center;\n  color: #7dd3fc;\n  box-shadow: 0 0 18px rgba(0, 158, 224, 0.22), inset 0 0 10px rgba(0, 158, 224, 0.14);\n  flex-shrink: 0;\n  padding: 0;\n  cursor: pointer;\n  transition: border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease, color 0.25s ease;\n}\n.alx-fab-orb[data-mood=\"idle\"]:hover {\n  border-color: rgba(125, 211, 252, 0.9);\n  box-shadow: 0 0 24px rgba(0, 158, 224, 0.42);\n}\n.alx-fab-orb svg { width: 32px; height: 32px; overflow: visible; }\n.alx-fab-eye { fill: currentColor; transform-box: fill-box; transform-origin: center; transition: transform 0.25s ease; }\n.alx-fab-bar { fill: currentColor; transform-box: fill-box; transform-origin: center; transition: opacity 0.2s ease, transform 0.18s ease; }\n.alx-fab-orb.audio-live .alx-fab-bar { transition: opacity 0.2s ease; }\n.alx-fab-orb[data-mood=\"idle\"] .alx-fab-bar { animation: alxFabIdle 2.8s ease-in-out infinite; }\n.alx-fab-orb[data-mood=\"listening\"] { border-color: rgba(248, 113, 113, 0.85); color: #fecaca; box-shadow: 0 0 24px rgba(248, 113, 113, 0.45); animation: alxFabPulse 0.9s ease-in-out infinite; }\n.alx-fab-orb[data-mood=\"listening\"] .alx-fab-bar { animation: alxFabListen 0.7s ease-in-out infinite; }\n.alx-fab-orb[data-mood=\"thinking\"] { border-color: rgba(56, 189, 248, 0.85); color: #38bdf8; box-shadow: 0 0 24px rgba(0, 158, 224, 0.42); }\n.alx-fab-orb[data-mood=\"thinking\"] .alx-fab-bar { animation: alxFabThink 1.1s ease-in-out infinite; }\n.alx-fab-orb[data-mood=\"speaking\"] { border-color: rgba(141, 198, 63, 0.88); color: #bef264; box-shadow: 0 0 26px rgba(141, 198, 63, 0.45); }\n.alx-fab-orb[data-mood=\"speaking\"]:not(.audio-live) .alx-fab-bar { animation: alxFabSpeak 0.55s ease-in-out infinite alternate; }\n.alx-fab-orb[data-mood=\"error\"] { border-color: rgba(251, 191, 36, 0.75); color: #fcd34d; }\n@keyframes alxFabIdle { 0%, 100% { transform: scaleY(0.75); opacity: 0.75; } 50% { transform: scaleY(1.05); opacity: 1; } }\n@keyframes alxFabPulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); } }\n@keyframes alxFabListen { 0%, 100% { transform: scaleY(0.85); } 50% { transform: scaleY(1.35); } }\n@keyframes alxFabThink { 0%, 100% { transform: scaleY(0.65); opacity: 0.55; } 50% { transform: scaleY(1.3); opacity: 1; } }\n@keyframes alxFabSpeak { 0% { transform: scaleY(0.55); } 100% { transform: scaleY(1.42); } }\n.alx-fab-title { margin: 0; font-size: 0.96rem; font-weight: 700; color: #f8fafc; }\n.alx-fab-sub { margin: 2px 0 0; font-size: 0.76rem; color: #7dd3fc; }\n.alx-fab-close {\n  background: rgba(255, 255, 255, 0.06);\n  border: 1px solid rgba(255, 255, 255, 0.12);\n  color: #cbd5e1;\n  width: 30px;\n  height: 30px;\n  border-radius: 50%;\n  cursor: pointer;\n  font-size: 0.95rem;\n  display: grid;\n  place-items: center;\n  flex-shrink: 0;\n}\n.alx-fab-close:hover { background: rgba(255, 255, 255, 0.14); color: #ffffff; }\n.alx-fab-controls {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  flex-wrap: wrap;\n}\n.alx-fab-voice-toggle {\n  display: inline-flex;\n  background: #171e27;\n  border: 1px solid rgba(255, 255, 255, 0.1);\n  border-radius: 999px;\n  padding: 2px;\n  gap: 2px;\n}\n.alx-fab-voice-opt {\n  border: none;\n  background: transparent;\n  color: #94a3b8;\n  font: inherit;\n  font-size: 0.74rem;\n  font-weight: 600;\n  padding: 5px 10px;\n  border-radius: 999px;\n  cursor: pointer;\n}\n.alx-fab-voice-opt[aria-pressed=\"true\"] {\n  background: rgba(0, 158, 224, 0.24);\n  color: #e0f2fe;\n}\n.alx-fab-status {\n  font-size: 0.8rem;\n  color: #cbd5e1;\n  min-height: 18px;\n}\n@media (max-width: 600px) {\n  .alx-voice-fab {\n    right: 14px;\n    bottom: calc(14px + env(safe-area-inset-bottom, 0px));\n    padding: 10px 15px;\n    font-size: 0.86rem;\n  }\n  .alx-voice-popover {\n    right: 14px;\n    bottom: calc(68px + env(safe-area-inset-bottom, 0px));\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  .alx-voice-fab, .alx-fab-orb, .alx-fab-bar { animation: none !important; transition: none !important; }\n}\n@media print {\n  .alx-voice-fab, .alx-voice-popover { display: none !important; }\n}\n</style>\n<button type=\"button\" id=\"alx-voice-fab\" class=\"alx-voice-fab\" aria-label=\"Fale com o BCC Digital, assistente de voz do curso\" aria-expanded=\"false\" aria-controls=\"alx-voice-popover\">\n  <span aria-hidden=\"true\">\ud83c\udf99\ufe0f</span>\n  <span>Assistente BCC Digital</span>\n</button>\n<section id=\"alx-voice-popover\" class=\"alx-voice-popover\" role=\"dialog\" aria-label=\"Assistente de Voz BCC Digital / C-3A\" aria-hidden=\"true\">\n  <div class=\"alx-fab-head\">\n    <div class=\"alx-fab-brand\">\n      <button type=\"button\" id=\"alx-fab-orb\" class=\"alx-fab-orb\" data-mood=\"idle\" aria-label=\"Tocar no avatar para falar\" title=\"Toque para falar\">\n        <svg viewBox=\"0 0 48 48\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\">\n          <rect class=\"alx-fab-eye\" x=\"15\" y=\"12.5\" width=\"4\" height=\"5\" rx=\"2\"/>\n          <rect class=\"alx-fab-eye\" x=\"29\" y=\"12.5\" width=\"4\" height=\"5\" rx=\"2\"/>\n          <g class=\"alx-fab-bars\">\n            <rect class=\"alx-fab-bar\" x=\"12\" y=\"26.5\" width=\"3.2\" height=\"7\" rx=\"1.6\"/>\n            <rect class=\"alx-fab-bar\" x=\"17.2\" y=\"25\" width=\"3.2\" height=\"10\" rx=\"1.6\"/>\n            <rect class=\"alx-fab-bar\" x=\"22.4\" y=\"24\" width=\"3.2\" height=\"12\" rx=\"1.6\"/>\n            <rect class=\"alx-fab-bar\" x=\"27.6\" y=\"25\" width=\"3.2\" height=\"10\" rx=\"1.6\"/>\n            <rect class=\"alx-fab-bar\" x=\"32.8\" y=\"26.5\" width=\"3.2\" height=\"7\" rx=\"1.6\"/>\n          </g>\n        </svg>\n      </button>\n      <div>\n        <p class=\"alx-fab-title\">BCC Digital / C-3A</p>\n        <p class=\"alx-fab-sub\">Toque no avatar para falar</p>\n      </div>\n    </div>\n    <button type=\"button\" id=\"alx-fab-close\" class=\"alx-fab-close\" aria-label=\"Fechar assistente\">\u2715</button>\n  </div>\n  <div class=\"alx-fab-controls\">\n    <div class=\"alx-fab-voice-toggle\" role=\"group\" aria-label=\"Escolha da voz\">\n      <button type=\"button\" id=\"alx-fab-voz-fem\" class=\"alx-fab-voice-opt\" data-voz=\"feminina\" aria-pressed=\"true\">Voz feminina</button>\n      <button type=\"button\" id=\"alx-fab-voz-masc\" class=\"alx-fab-voice-opt\" data-voz=\"masculina\" aria-pressed=\"false\">Voz masculina</button>\n    </div>\n    <a href=\"https://ialxnder.fly.dev/mural/assistente\" style=\"font-size:0.75rem;color:#94a3b8;text-decoration:none;\">Abrir tela cheia \u2197</a>\n  </div>\n  <form id=\"alx-fab-form\" style=\"display:flex;gap:6px;margin:0;\"><input id=\"alx-fab-input\" type=\"text\" placeholder=\"Ou digite sua pergunta\" aria-label=\"Digite sua pergunta\" autocomplete=\"off\" style=\"flex:1;min-width:0;padding:9px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.18);background:#171e27;color:#f1f5f9;font-size:16px;\"><button type=\"submit\" style=\"border:0;border-radius:999px;padding:9px 14px;background:#0284c7;color:#fff;font-weight:700;font-size:.85rem;cursor:pointer;\">Enviar</button></form>\n  <div id=\"alx-fab-status\" class=\"alx-fab-status\" role=\"status\" aria-live=\"polite\"></div>\n  <div id=\"alx-fab-answer\" style=\"font-size:.84rem;line-height:1.4;color:#e2e8f0;max-height:30vh;overflow:auto;\"></div>\n</section>";
    while (wrap.firstChild) {
      document.body.appendChild(wrap.firstChild);
    }
    (function() {
  if (window.__alxVoiceFabInit) return;
  window.__alxVoiceFabInit = true;
  const fab = document.getElementById('alx-voice-fab');
  const pop = document.getElementById('alx-voice-popover');
  const orb = document.getElementById('alx-fab-orb');
  const closeBtn = document.getElementById('alx-fab-close');
  const statusEl = document.getElementById('alx-fab-status');
  const answerEl = document.getElementById('alx-fab-answer');
  const formEl = document.getElementById('alx-fab-form');
  const inputEl = document.getElementById('alx-fab-input');
  const btnFem = document.getElementById('alx-fab-voz-fem');
  const btnMasc = document.getElementById('alx-fab-voz-masc');
  if (!fab || !pop || !orb) return;
  const synthBars = Array.from(orb.querySelectorAll('.alx-fab-bar'));
  let voz = 'feminina';
  try { if (localStorage.getItem('alxnder_voz') === 'masculina') voz = 'masculina'; } catch (_) {}
  let audioAtual = null, audioUrl = null, utterAtual = null;
  let askAbort = null, vozAbort = null, askSeq = 0, vozSeq = 0;
  let audioCtx = null, analyser = null, rafId = 0, dataArr = null;
  // Um único elemento de áudio, liberado no toque do usuário: no iPhone o play() depois de
  // uma resposta de rede (fora do toque) é bloqueado se o elemento for novo.
  const player = new Audio();
  let playerSrcNode = null;
  const SILENCIO = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
  function liberarAudio() {
    try {
      player.src = SILENCIO;
      const pr = player.play();
      if (pr && pr.catch) pr.catch(() => {});
    } catch (_) {}
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === 'suspended') audioCtx.resume();
      }
    } catch (_) {}
  }

  function syncVoz() {
    btnFem.setAttribute('aria-pressed', voz === 'feminina' ? 'true' : 'false');
    btnMasc.setAttribute('aria-pressed', voz === 'masculina' ? 'true' : 'false');
  }
  syncVoz();
  [btnFem, btnMasc].forEach(b => b.addEventListener('click', () => {
    voz = b.dataset.voz === 'masculina' ? 'masculina' : 'feminina';
    try { localStorage.setItem('alxnder_voz', voz); } catch (_) {}
    syncVoz();
  }));

  function setMood(mood, msg) {
    orb.dataset.mood = mood || 'idle';
    statusEl.textContent = msg || '';
  }
  function stopViz() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    orb.classList.remove('audio-live');
    synthBars.forEach(b => { b.style.transform = ''; });
  }
  function startViz(audio) {
    stopViz();
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      if (!playerSrcNode) playerSrcNode = audioCtx.createMediaElementSource(audio);
      try { playerSrcNode.disconnect(); } catch (_) {}
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      playerSrcNode.connect(analyser);
      analyser.connect(audioCtx.destination);
      dataArr = new Uint8Array(analyser.frequencyBinCount);
      orb.classList.add('audio-live');
      const bins = [1, 2, 3, 4, 6];
      (function tick() {
        if (!analyser || !audioAtual) { stopViz(); return; }
        analyser.getByteFrequencyData(dataArr);
        synthBars.forEach((bar, i) => {
          const v = dataArr[bins[i]] || 0;
          bar.style.transform = 'scaleY(' + (0.55 + (v / 255) * 0.90).toFixed(2) + ')';
        });
        rafId = requestAnimationFrame(tick);
      })();
    } catch (_) { stopViz(); }
  }
  function pararAudio() {
    vozSeq++;
    if (vozAbort) { try { vozAbort.abort(); } catch (_) {} vozAbort = null; }
    stopViz();
    if (audioAtual) { try { audioAtual.pause(); } catch (_) {} audioAtual = null; }
    try { player.pause(); } catch (_) {}
    if (audioUrl) { URL.revokeObjectURL(audioUrl); audioUrl = null; }
    if ('speechSynthesis' in window) { utterAtual = null; try { window.speechSynthesis.cancel(); } catch (_) {} }
    setMood('idle', '');
  }
  function falarNavegador(texto) {
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      setMood('idle', texto);
      return;
    }
    pararAudio();
    const u = new SpeechSynthesisUtterance(texto);
    utterAtual = u;
    u.lang = 'pt-BR';
    u.onstart = () => { if (utterAtual === u) setMood('speaking', 'Falando…'); };
    u.onend = () => { if (utterAtual === u) { utterAtual = null; setMood('idle', ''); } };
    u.onerror = (ev) => {
      if (utterAtual !== u) return;
      utterAtual = null;
      const err = ev && ev.error;
      if (err === 'canceled' || err === 'interrupted') setMood('idle', '');
      else setMood('idle', texto);
    };
    window.speechSynthesis.speak(u);
  }
  async function reproduzirVoz(texto, textoFallback) {
    if (!texto) return;
    pararAudio();
    const seq = ++vozSeq;
    vozAbort = new AbortController();
    setMood('thinking', 'Preparando a voz…');
    try {
      const resp = await fetch('https://ialxnder.fly.dev/mural/assistente/falar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texto: texto, voz: voz }),
        signal: vozAbort.signal
      });
      if (seq !== vozSeq) return;
      if (resp.status === 503) { falarNavegador(texto); return; }
      if (!resp.ok) { setMood('idle', textoFallback || texto); return; }
      const blob = await resp.blob();
      if (seq !== vozSeq) return;
      audioUrl = URL.createObjectURL(blob);
      const audio = player;
      audio.src = audioUrl;
      audioAtual = audio;
      audio.onplay = () => { if (audioAtual === audio) { setMood('speaking', 'Falando…'); startViz(audio); } };
      audio.onended = () => { if (audioAtual === audio) pararAudio(); };
      audio.onerror = () => { if (audioAtual === audio) falarNavegador(texto); };
      await audio.play();
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      if (seq === vozSeq) {
        pararAudio();
        falarNavegador(texto);
        statusEl.textContent = textoFallback || texto;
      }
    }
  }
  async function perguntar(texto) {
    const q = (texto || '').trim();
    if (!q) { setMood('idle', ''); return; }
    pararAudio();
    const seq = ++askSeq;
    if (askAbort) { try { askAbort.abort(); } catch (_) {} }
    askAbort = new AbortController();
    setMood('thinking', 'Consultando…');
    try {
      const resp = await fetch('https://ialxnder.fly.dev/mural/assistente/perguntar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pergunta: q }),
        signal: askAbort.signal
      });
      if (seq !== askSeq) return;
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) { setMood('error', data.mensagem || 'Não consegui responder agora.'); return; }
      if (answerEl) answerEl.textContent = data.texto || data.fala || '';
      const fala = data.fala || data.texto || '';
      if (fala) await reproduzirVoz(fala, data.texto);
      else setMood('idle', data.texto || '');
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      if (seq === askSeq) setMood('error', 'Não consegui responder agora.');
    }
  }
  function abrir(open) {
    pop.classList.toggle('open', open);
    pop.setAttribute('aria-hidden', open ? 'false' : 'true');
    fab.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) orb.focus();
    else pararAudio();
  }
  if (formEl && inputEl) {
    formEl.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const q = inputEl.value.trim();
      if (!q) return;
      liberarAudio();
      inputEl.value = '';
      perguntar(q);
    });
  }
  fab.addEventListener('click', () => abrir(!pop.classList.contains('open')));
  closeBtn.addEventListener('click', () => { abrir(false); fab.focus(); });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && pop.classList.contains('open')) { abrir(false); fab.focus(); }
  });
  // Entrada por voz sem o ditado do aparelho: grava o áudio no navegador e o servidor transcreve.
  let gravador = null, trilha = null, pedacos = [], tempoGravacao = null;
  function escolherFormato() {
    const opcoes = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm'];
    if (typeof MediaRecorder === 'undefined') return null;
    for (const o of opcoes) { try { if (MediaRecorder.isTypeSupported(o)) return o; } catch (_) {} }
    return '';
  }
  function soltarMicrofone() {
    if (tempoGravacao) { clearTimeout(tempoGravacao); tempoGravacao = null; }
    if (trilha) { try { trilha.getTracks().forEach(t => t.stop()); } catch (_) {} trilha = null; }
  }
  async function enviarAudio(blob) {
    setMood('thinking', 'Entendendo a pergunta…');
    try {
      const resp = await fetch('https://ialxnder.fly.dev/mural/assistente/ouvir', {
        method: 'POST',
        headers: { 'Content-Type': (blob.type || 'audio/webm').split(';')[0] },
        body: blob
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) { setMood('error', data.mensagem || 'Não consegui entender o áudio. Digite a pergunta abaixo.'); return; }
      perguntar(data.texto || '');
    } catch (_) {
      setMood('error', 'Sem conexão para enviar o áudio. Digite a pergunta abaixo.');
    }
  }
  async function iniciarGravacao() {
    const formato = escolherFormato();
    if (formato === null || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMood('error', 'Este navegador não grava áudio. Digite a pergunta abaixo.');
      return;
    }
    liberarAudio();
    pararAudio();
    try {
      trilha = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      const nome = err && err.name;
      setMood('error', (nome === 'NotAllowedError' || nome === 'SecurityError')
        ? 'Microfone bloqueado. Libere-o nas configurações do navegador ou digite abaixo.'
        : 'Não encontrei microfone. Digite a pergunta abaixo.');
      return;
    }
    pedacos = [];
    try {
      gravador = formato ? new MediaRecorder(trilha, { mimeType: formato }) : new MediaRecorder(trilha);
    } catch (_) {
      soltarMicrofone();
      setMood('error', 'Não foi possível gravar. Digite a pergunta abaixo.');
      return;
    }
    const g = gravador;
    g.ondataavailable = (ev) => { if (ev.data && ev.data.size) pedacos.push(ev.data); };
    g.onstop = () => {
      const tipo = g.mimeType || formato || 'audio/webm';
      soltarMicrofone();
      gravador = null;
      const blob = new Blob(pedacos, { type: tipo });
      pedacos = [];
      if (blob.size < 800) { setMood('idle', 'Não ouvi nada. Toque no avatar e fale a pergunta.'); return; }
      enviarAudio(blob);
    };
    g.start();
    setMood('listening', 'Ouvindo… fale e toque no avatar para enviar.');
    tempoGravacao = setTimeout(() => { try { if (g.state === 'recording') g.stop(); } catch (_) {} }, 15000);
  }
  orb.addEventListener('click', () => {
    if (gravador) {
      try { if (gravador.state === 'recording') gravador.stop(); } catch (_) {}
      return;
    }
    if (audioAtual || (('speechSynthesis' in window) && window.speechSynthesis.speaking)) {
      pararAudio();
      return;
    }
    iniciarGravacao();
  });
})();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
