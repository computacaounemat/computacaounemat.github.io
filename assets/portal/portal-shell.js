(function () {
  'use strict';

  function initPortalShell() {
    var sidebar = document.getElementById('bcc-sidebar');
    var overlay = document.getElementById('bcc-sidebar-overlay');
    var openBtn = document.getElementById('bcc-btn-hamburger');
    var closeBtn = document.getElementById('bcc-btn-close-sidebar');

    var mqDesktop = window.matchMedia('(min-width: 768px)');
    var lastFocused = null;

    if (sidebar) {
      function syncInert() {
        if (mqDesktop.matches) {
          sidebar.removeAttribute('inert');
          sidebar.classList.remove('is-open');
          if (overlay) overlay.classList.remove('is-open');
          if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
          document.body.style.overflow = '';
        } else if (!sidebar.classList.contains('is-open')) {
          sidebar.setAttribute('inert', '');
        }
      }

      function openSidebar() {
        if (mqDesktop.matches) return;
        lastFocused = document.activeElement;
        sidebar.removeAttribute('inert');
        sidebar.classList.add('is-open');
        if (overlay) overlay.classList.add('is-open');
        if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
        if (closeBtn) {
          closeBtn.focus();
        }
      }

      function closeSidebar(restoreFocus) {
        sidebar.classList.remove('is-open');
        if (overlay) overlay.classList.remove('is-open');
        if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        if (!mqDesktop.matches) {
          sidebar.setAttribute('inert', '');
        }
        if (restoreFocus && lastFocused && typeof lastFocused.focus === 'function') {
          lastFocused.focus();
        }
      }

      if (openBtn) {
        openBtn.addEventListener('click', function () {
          if (sidebar.classList.contains('is-open')) {
            closeSidebar(true);
          } else {
            openSidebar();
          }
        });
      }

      if (closeBtn) {
        closeBtn.addEventListener('click', function () {
          closeSidebar(true);
        });
      }

      if (overlay) {
        overlay.addEventListener('click', function () {
          closeSidebar(true);
        });
      }

      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && sidebar.classList.contains('is-open')) {
          closeSidebar(true);
        }
      });

      if (typeof mqDesktop.addEventListener === 'function') {
        mqDesktop.addEventListener('change', syncInert);
      } else if (typeof mqDesktop.addListener === 'function') {
        mqDesktop.addListener(syncInert);
      }

      syncInert();
    }

    // Higiene de segurança em links externos (rel="noopener noreferrer")
    document.querySelectorAll('a[target="_blank"]').forEach(function (a) {
      var rel = (a.getAttribute('rel') || '').trim();
      var tokens = rel ? rel.split(/\s+/) : [];
      if (tokens.indexOf('noopener') === -1) tokens.push('noopener');
      if (tokens.indexOf('noreferrer') === -1) tokens.push('noreferrer');
      a.setAttribute('rel', tokens.join(' '));
    });

    // Rastreamento de cliques estratégicos no Google Analytics 4 (GA4)
    document.addEventListener('click', function (ev) {
      if (typeof window.gtag !== 'function') return;
      var anchor = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('a[href]') : null;
      if (!anchor) return;

      var href = (anchor.getAttribute('href') || '').trim();
      if (!href || href.charAt(0) === '#') return;

      var cleanPath = href.split(/[?#]/)[0].toLowerCase();
      var lowerHref = href.toLowerCase();
      var categoria = '';

      if (/\.(pdf|docx?|xlsx?|csv|zip)$/.test(cleanPath)) {
        categoria = 'download_documento';
      } else if (lowerHref.indexOf('sigaa.unemat.br') !== -1) {
        categoria = 'sigaa';
      } else if (lowerHref.indexOf('ialxnder.fly.dev') !== -1) {
        categoria = 'mural_ou_bcc_digital';
      } else if (lowerHref.indexOf('instagram.com') !== -1) {
        categoria = 'instagram';
      } else if (lowerHref.indexOf('wa.me/') !== -1 || lowerHref.indexOf('whatsapp.com') !== -1) {
        categoria = 'whatsapp';
      } else if (lowerHref.indexOf('unemat.br') !== -1) {
        categoria = 'unemat_institucional';
      }

      if (!categoria) return;

      var rotulo = (anchor.textContent || anchor.getAttribute('aria-label') || href).replace(/\s+/g, ' ').trim().slice(0, 100);
      window.gtag('event', 'clique_estrategico', {
        categoria: categoria,
        rotulo: rotulo,
        destino: href,
        pagina: window.location.pathname || '/'
      });
    });

    // Vinheta na primeira visita do navegador (apenas desktop na home, após load, minimizando para o logo)
    var path = window.location.pathname || '/';
    var isHome = path === '/' || path === '/index.html' || /\/computacaounemat\.github\.io\/(index\.html)?$/.test(path);
    var storageKey = 'bcc_portal_vinheta_vista_v1';
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var isMobileViewport = window.matchMedia && window.matchMedia('(max-width: 767px)').matches;
    var saveData = navigator.connection && navigator.connection.saveData;
    var alreadySeen = false;
    try {
      alreadySeen = window.localStorage.getItem(storageKey) === '1';
    } catch (_e) {
      alreadySeen = false;
    }

    if (isHome && !alreadySeen && !reduceMotion && !isMobileViewport && !saveData) {
      try {
        window.localStorage.setItem(storageKey, '1');
      } catch (_e2) {}

      var intro = document.createElement('div');
      intro.className = 'bcc-portal-intro';
      intro.setAttribute('role', 'dialog');
      intro.setAttribute('aria-label', 'Vinheta de abertura do curso de Ciência da Computação');
      intro.innerHTML =
        '<div class="bcc-portal-intro-backdrop"></div>' +
        '<div class="bcc-portal-intro-frame">' +
          '<video class="bcc-portal-intro-video" playsinline preload="auto" poster="./marca/arquivos/vinheta-bcc-capa.jpg" aria-label="Vinheta oficial do curso de Ciência da Computação — UNEMAT">' +
            '<source src="./marca/arquivos/vinheta-bcc.mp4" type="video/mp4">' +
          '</video>' +
          '<div class="bcc-portal-stage-ctrls">' +
            '<button type="button" class="bcc-portal-video-ctrl" data-bcc-sound aria-pressed="false">Ativar som</button>' +
            '<button type="button" class="bcc-portal-video-ctrl" data-bcc-skip>Pular</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(intro);

      var frame = intro.querySelector('.bcc-portal-intro-frame');
      var video = intro.querySelector('video');
      var btnSom = intro.querySelector('[data-bcc-sound]');
      var btnPular = intro.querySelector('[data-bcc-skip]');
      var fechando = false;

      var syncSom = function () {
        if (!btnSom) return;
        btnSom.textContent = video.muted ? 'Ativar som' : 'Silenciar';
        btnSom.setAttribute('aria-pressed', video.muted ? 'false' : 'true');
      };

      var getTargetLogo = function () {
        if (mqDesktop.matches) {
          return document.querySelector('.bcc-brand-logo');
        }
        return document.querySelector('.bcc-mobile-title') || document.querySelector('.bcc-brand-logo');
      };

      var minimizarParaLogo = function () {
        if (fechando || intro.hidden) return;
        fechando = true;
        video.pause();

        var target = getTargetLogo();
        if (!target) {
          intro.hidden = true;
          intro.remove();
          return;
        }

        var fromRect = frame.getBoundingClientRect();
        var toRect = target.getBoundingClientRect();
        var dx = (toRect.left + toRect.width / 2) - (fromRect.left + fromRect.width / 2);
        var dy = (toRect.top + toRect.height / 2) - (fromRect.top + fromRect.height / 2);
        var scale = Math.max(0.04, Math.min(toRect.width / fromRect.width, toRect.height / fromRect.height));

        intro.classList.add('bcc-morphing');
        requestAnimationFrame(function () {
          frame.style.transform = 'translate3d(' + dx + 'px, ' + dy + 'px, 0) scale(' + scale + ')';
          frame.style.borderRadius = '24px';
          frame.style.opacity = '0.08';
        });

        window.setTimeout(function () {
          intro.hidden = true;
          intro.remove();
          target.classList.add('bcc-pulse');
          window.setTimeout(function () {
            target.classList.remove('bcc-pulse');
          }, 550);
        }, 820);
      };

      video.muted = false;
      syncSom();
      var playPromise = video.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(syncSom).catch(function () {
          video.muted = true;
          syncSom();
          video.play().catch(function () {});
        });
      }

      video.addEventListener('ended', minimizarParaLogo);
      if (btnPular) {
        btnPular.addEventListener('click', function (ev) {
          ev.preventDefault();
          minimizarParaLogo();
        });
      }
      if (btnSom) {
        btnSom.addEventListener('click', function (ev) {
          ev.preventDefault();
          video.muted = !video.muted;
          if (video.paused) video.play().catch(function () {});
          syncSom();
        });
      }
      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && !intro.hidden && document.body.contains(intro)) {
          minimizarParaLogo();
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPortalShell);
  } else {
    initPortalShell();
  }
})();
