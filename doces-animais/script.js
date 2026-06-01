/* ============================================================
   CANIL DOCES ANIMAIS — script.js
   Funcionalidades: Navbar, Reveal, Contadores, Progresso,
   Slider, Galeria Modal, PIX Copy, QR Code, Formulário
   ============================================================ */

'use strict';

/* ─── NAVBAR ──────────────────────────────────────────────── */
(function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  // Scroll effect
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
    document.getElementById('backToTop').classList.toggle('show', window.scrollY > 400);
  }, { passive: true });

  // Mobile menu
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });

  // Close on link click
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
})();

/* ─── BACK TO TOP ─────────────────────────────────────────── */
document.getElementById('backToTop').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ─── SCROLL REVEAL ───────────────────────────────────────── */
(function initReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
})();

/* ─── ANIMATED COUNTERS ───────────────────────────────────── */
(function initCounters() {
  function animateCounter(el) {
    const target = +el.dataset.target;
    const duration = 1800;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      el.textContent = Math.round(ease * target);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }
    requestAnimationFrame(step);
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCounter(e.target);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-target]').forEach(el => io.observe(el));
})();

/* ─── PROGRESS BAR ────────────────────────────────────────── */
(function initProgress() {
  const fill = document.getElementById('progressFill');
  if (!fill) return;
  const pct = fill.dataset.percent;

  const io = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      fill.style.width = pct + '%';
      io.disconnect();
    }
  }, { threshold: 0.3 });
  io.observe(fill);
})();

/* ─── CHART BARS ──────────────────────────────────────────── */
(function initChartBars() {
  const bars = document.querySelectorAll('.chart-bar-fill');
  if (!bars.length) return;

  const io = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      bars.forEach(bar => {
        const w = bar.style.getPropertyValue('--w');
        // Reset then animate
        bar.style.width = '0';
        requestAnimationFrame(() => {
          requestAnimationFrame(() => { bar.style.width = w; });
        });
      });
      io.disconnect();
    }
  }, { threshold: 0.3 });
  io.observe(bars[0]);
})();

/* ─── DEPOIMENTOS SLIDER ──────────────────────────────────── */
(function initSlider() {
  const cards   = document.querySelectorAll('.depo-card');
  const dotsWrap = document.getElementById('depoDots');
  const prev    = document.getElementById('depoPrev');
  const next    = document.getElementById('depoNext');
  const slider  = document.getElementById('depoSlider');
  if (!slider || !cards.length) return;

  let current = 0;
  let autoTimer;

  // Create dots
  cards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'depo-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Depoimento ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  // Wrap cards in inner
  const inner = document.createElement('div');
  inner.className = 'depo-slider-inner';
  cards.forEach(c => inner.appendChild(c));
  slider.appendChild(inner);

  function goTo(idx) {
    current = (idx + cards.length) % cards.length;
    inner.style.transform = `translateX(-${current * 100}%)`;
    dotsWrap.querySelectorAll('.depo-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
    resetAuto();
  }

  function resetAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(current + 1), 5500);
  }

  prev.addEventListener('click', () => goTo(current - 1));
  next.addEventListener('click', () => goTo(current + 1));

  // Touch swipe
  let startX = 0;
  slider.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  slider.addEventListener('touchend',   e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) goTo(current + (diff > 0 ? 1 : -1));
  }, { passive: true });

  resetAuto();
})();

/* ─── GALERIA MODAL ───────────────────────────────────────── */
(function initGaleria() {
  const overlay  = document.getElementById('modalOverlay');
  const closeBtn = document.getElementById('modalClose');
  const modalImg = document.getElementById('modalImg');
  const modalNome= document.getElementById('modalNome');
  const modalDesc= document.getElementById('modalDesc');

  document.querySelectorAll('.galeria-item').forEach(item => {
    item.addEventListener('click', () => {
      const img  = item.querySelector('img');
      modalImg.src    = img.src;
      modalImg.alt    = img.alt;
      modalNome.textContent = item.dataset.nome || '';
      modalDesc.textContent = item.dataset.desc || '';
      overlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  function closeModal() {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
})();

/* ─── VALOR BUTTONS ───────────────────────────────────────── */
(function initValores() {
  document.querySelectorAll('.valor-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.valor-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      if (btn.dataset.valor === 'outro') {
        // Scroll to PIX box
        document.getElementById('doacao').scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });
})();

/* ─── PIX COPY ────────────────────────────────────────────── */
const PIX_KEY = 'neidecanildocesanimais@gmail.com';

function copiarPix() {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(PIX_KEY).then(showToast);
  } else {
    // Fallback
    const ta = document.createElement('textarea');
    ta.value = PIX_KEY;
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast();
  }
}

function showToast() {
  const toast = document.getElementById('pixToast');
  if (!toast) return;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);

  // Animate copy button
  const btn = document.getElementById('btnCopy');
  if (btn) {
    btn.innerHTML = '<i class="fa-solid fa-check"></i> Copiado!';
    btn.style.background = 'var(--green)';
    setTimeout(() => {
      btn.innerHTML = '<i class="fa-regular fa-copy"></i> Copiar';
      btn.style.background = '';
    }, 3000);
  }
}

// Expose globally for onclick in HTML
window.copiarPix = copiarPix;

/* ─── QR CODE PIX ─────────────────────────────────────────── */
(function initQRCode() {
  const container = document.getElementById('qrCode');
  if (!container || typeof QRCode === 'undefined') return;

  try {
    new QRCode(container, {
      text: PIX_KEY,
      width: 180,
      height: 180,
      colorDark: '#0e3d5c',
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.M,
    });
  } catch (e) {
    // Fallback: show key text
    container.innerHTML = `<p style="font-size:.75rem;color:#888;text-align:center;padding:1rem;">QR Code: ${PIX_KEY}</p>`;
  }
})();

/* ─── FORMULÁRIO DE CONTATO ───────────────────────────────── */
window.enviarFormulario = function(e) {
  e.preventDefault();
  const form    = document.getElementById('contatoForm');
  const success = document.getElementById('formSuccess');

  // Simulate submission
  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Enviando...';

  setTimeout(() => {
    form.style.display = 'none';
    success.classList.add('show');
  }, 1400);
};

/* ─── SMOOTH PARALLAX (hero) ──────────────────────────────── */
(function initParallax() {
  const heroImg = document.querySelector('.hero-img');
  if (!heroImg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY < window.innerHeight) {
      heroImg.style.transform = `scale(1.06) translateY(${window.scrollY * 0.25}px)`;
    }
  }, { passive: true });
})();

/* ─── ACTIVE NAV LINK ON SCROLL ──────────────────────────── */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-links a[href^="#"]');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 120) current = s.id;
    });
    navItems.forEach(a => {
      a.style.fontWeight = a.getAttribute('href') === `#${current}` ? '700' : '';
    });
  }, { passive: true });
})();

/* ─── INIT LOG ────────────────────────────────────────────── */
console.log('%c🐾 Canil Doces Animais', 'font-size:1.2rem;font-weight:bold;color:#27ae60;');
console.log('%cSite carregado com sucesso. Ajude a transformar vidas! 💚', 'color:#1a5f8a;');
