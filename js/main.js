// ============================================
// ATELIER MIRA — main.js
// ============================================

(() => {
  const root = document.documentElement;
  const HTML_KEYS = new Set(['contactTitle']); // keys whose value contains HTML and must use innerHTML

  let currentLang = 'ar';

  /* ---------- LANGUAGE TOGGLE ---------- */
  function applyLanguage(lang) {
    currentLang = lang;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = translations[lang].title;

    document.querySelectorAll('[data-key]').forEach(el => {
      const key = el.getAttribute('data-key');
      const value = translations[lang][key];
      if (value === undefined) return;

      if (el.tagName === 'OPTION') {
        el.textContent = value;
        return;
      }
      if (HTML_KEYS.has(key)) {
        el.innerHTML = value;
      } else {
        el.textContent = value;
      }
    });

    // update lang toggle button label
    const langBtn = document.querySelector('.lang-current');
    langBtn.textContent = lang === 'ar' ? 'EN' : 'AR';

    localStorage.setItem('atelier-lang', lang);
  }

  const langToggle = document.getElementById('langToggle');
  langToggle.addEventListener('click', () => {
    applyLanguage(currentLang === 'ar' ? 'en' : 'ar');
  });

  // init language (default Arabic, but respect saved preference)
  const savedLang = localStorage.getItem('atelier-lang');
  applyLanguage(savedLang === 'en' ? 'en' : 'ar');

  /* ---------- HEADER SCROLL STATE ---------- */
  const header = document.getElementById('header');
  let lastScroll = 0;
  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 40);

    // progress bar
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (y / docHeight) * 100 : 0;
    document.getElementById('progressFill').style.width = progress + '%';

    lastScroll = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- MOBILE MENU ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('active');
    mobileNav.classList.toggle('open');
    document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
  });
  mobileNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      menuToggle.classList.remove('active');
      mobileNav.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  /* ---------- SCROLL REVEAL ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));

  // stagger hero title lines individually
  document.querySelectorAll('.hero-title .line').forEach((line, i) => {
    line.style.transitionDelay = `${i * 0.08}s`;
  });

  /* ---------- DRAWER PANEL IN-VIEW (for rule animation) ---------- */
  const drawerPanels = document.querySelectorAll('.drawer-panel');
  const panelObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('in-view');
    });
  }, { threshold: 0.4 });
  drawerPanels.forEach(p => panelObserver.observe(p));

  /* ---------- PARALLAX (hero + studio image) ---------- */
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  const parallaxSlowEls = document.querySelectorAll('[data-parallax-slow]');

  function updateParallax() {
    const winH = window.innerHeight;
    parallaxEls.forEach(el => {
      const rect = el.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const offset = (center - winH / 2) * 0.08;
      const img = el.querySelector('img');
      if (img) img.style.transform = `translateY(${-9 + (offset * 0.15)}%)`;
    });
    parallaxSlowEls.forEach(el => {
      const rect = el.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const offset = (center - winH / 2) * 0.06;
      const img = el.querySelector('img');
      if (img) img.style.transform = `translateY(${offset * 0.2}%)`;
    });
  }

  let parallaxTicking = false;
  window.addEventListener('scroll', () => {
    if (!parallaxTicking) {
      requestAnimationFrame(() => { updateParallax(); parallaxTicking = false; });
      parallaxTicking = true;
    }
  }, { passive: true });

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    updateParallax();
  }

  /* ---------- DRAWER SCROLL CONTROLS ---------- */
  const drawer = document.getElementById('drawer');
  const drawerPrev = document.getElementById('drawerPrev');
  const drawerNext = document.getElementById('drawerNext');
  const drawerProgressFill = document.getElementById('drawerProgressFill');

  function getScrollAmount() {
    const panel = drawer.querySelector('.drawer-panel');
    const gap = parseFloat(getComputedStyle(drawer).gap) || 24;
    return panel.offsetWidth + gap;
  }

  // arrows scroll the drawer; direction inverted in RTL since "next" visually
  // means moving toward the start of the document in RTL flex order
  drawerNext.addEventListener('click', () => {
    const amount = getScrollAmount();
    drawer.scrollBy({ left: root.dir === 'rtl' ? -amount : amount, behavior: 'smooth' });
  });
  drawerPrev.addEventListener('click', () => {
    const amount = getScrollAmount();
    drawer.scrollBy({ left: root.dir === 'rtl' ? amount : -amount, behavior: 'smooth' });
  });

  function updateDrawerProgress() {
    const maxScroll = drawer.scrollWidth - drawer.clientWidth;
    if (maxScroll <= 0) {
      drawerProgressFill.style.width = '100%';
      return;
    }
    const scrolled = Math.abs(drawer.scrollLeft);
    const pct = Math.min(100, (scrolled / maxScroll) * 100);
    drawerProgressFill.style.width = Math.max(8, pct) + '%';
  }
  drawer.addEventListener('scroll', updateDrawerProgress, { passive: true });
  updateDrawerProgress();
  window.addEventListener('resize', updateDrawerProgress);

  /* ---------- CURSOR GLOW ---------- */
  const cursorGlow = document.getElementById('cursorGlow');
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener('mousemove', (e) => {
      cursorGlow.style.left = e.clientX + 'px';
      cursorGlow.style.top = e.clientY + 'px';
    }, { passive: true });
  }

  /* ---------- COUNTER ANIMATION ---------- */
  const statNums = document.querySelectorAll('.stat-num');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-count'), 10);
      const duration = 1400;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(tick);
      }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        el.textContent = target;
      } else {
        requestAnimationFrame(tick);
      }
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  statNums.forEach(el => counterObserver.observe(el));

  /* ---------- FLOATING LABEL SELECT HANDLING ---------- */
  document.querySelectorAll('.float-wrap select').forEach(select => {
    select.addEventListener('change', () => {
      select.classList.toggle('has-value', !!select.value);
    });
  });

  /* ---------- CONTACT FORM -> WHATSAPP ---------- */
  const contactForm = document.getElementById('contactForm');
  const WHATSAPP_NUMBER = '966500000000'; // TODO: replace with real business number

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('fName').value.trim();
    const phone = document.getElementById('fPhone').value.trim();
    const type = document.getElementById('fType').value;
    const budget = document.getElementById('fBudget').value;
    const msg = document.getElementById('fMsg').value.trim();

    if (!name || !phone || !type || !budget) {
      // basic native validation feedback
      contactForm.reportValidity();
      return;
    }

    const isAr = currentLang === 'ar';
    const lines = isAr
      ? [
          `طلب استشارة جديد — أتيليه ميرا`,
          `الاسم: ${name}`,
          `الهاتف: ${phone}`,
          `نوع المساحة: ${type}`,
          `الميزانية: ${budget}`,
          msg ? `تفاصيل: ${msg}` : null
        ]
      : [
          `New consultation request — Atelier Mira`,
          `Name: ${name}`,
          `Phone: ${phone}`,
          `Space type: ${type}`,
          `Budget: ${budget}`,
          msg ? `Details: ${msg}` : null
        ];

    const text = encodeURIComponent(lines.filter(Boolean).join('\n'));
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, '_blank');
  });

})();
