/* ============================================================
   دوامي — Landing page behaviour
   بلا اعتماديات خارجية: كل الحركة عبر transform/opacity فقط.
   ============================================================ */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     الإعدادات — المكان الوحيد الذي تُحدَّث فيه روابط المتاجر.
     ضع رابط App Store هنا عند نشر التطبيق، ويعمل كل شيء تلقائياً:
     الزر الذكي، النافذة، والشارة تتحوّل من "قريبًا" إلى رابط.
     --------------------------------------------------------- */
  var STORE = {
    play: 'https://play.google.com/store/apps/details?id=com.attendance_budget_app.AH',
    appStore: null
  };

  var doc = document;
  var root = doc.documentElement;

  /* =========================================================
     1. اكتشاف النظام
     ========================================================= */
  function detectPlatform() {
    var uaData = navigator.userAgentData;
    if (uaData && uaData.platform) {
      var p = uaData.platform.toLowerCase();
      if (p.indexOf('android') > -1) return 'android';
      if (uaData.mobile && p.indexOf('ios') > -1) return 'ios';
    }

    var ua = navigator.userAgent || '';

    if (/android/i.test(ua)) return 'android';
    if (/iPhone|iPod/i.test(ua)) return 'ios';
    if (/iPad/i.test(ua)) return 'ios';

    // iPadOS 13+ يعرّف نفسه كـ Mac — يفرّقه وجود لمس متعدد.
    var platform = (navigator.platform || '');
    if (/Mac/i.test(platform) && navigator.maxTouchPoints > 1) return 'ios';

    return 'desktop';
  }

  var platform = detectPlatform();

  /* =========================================================
     2. حالة الحركة — نظام المستخدم أولاً، ثم قدرة الجهاز
     ========================================================= */
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  function isLowPower() {
    var mem = navigator.deviceMemory;
    var cores = navigator.hardwareConcurrency;
    if (typeof mem === 'number' && mem < 4) return true;
    if (typeof cores === 'number' && cores < 4) return true;
    return false;
  }

  var motionOff = reduceQuery.matches || isLowPower();

  function applyMotionState() {
    motionOff = reduceQuery.matches || isLowPower();
    root.classList.toggle('no-motion', motionOff);
  }
  applyMotionState();

  if (reduceQuery.addEventListener) {
    reduceQuery.addEventListener('change', applyMotionState);
  }

  /* =========================================================
     3. الزر الذكي + نافذة التحميل
     ========================================================= */
  var modal = doc.getElementById('downloadModal');
  var modalPanel = modal ? modal.querySelector('.modal__panel') : null;
  var modalTitle = doc.getElementById('modalTitle');
  var modalSub = doc.getElementById('modalSub');
  var lastFocused = null;

  function openModal(title, sub) {
    if (!modal) return;
    if (title && modalTitle) modalTitle.textContent = title;
    if (sub && modalSub) modalSub.textContent = sub;

    lastFocused = doc.activeElement;
    modal.hidden = false;
    // إطار واحد قبل إضافة الصنف حتى تعمل حركة الدخول.
    requestAnimationFrame(function () {
      modal.classList.add('is-open');
    });
    doc.body.style.overflow = 'hidden';
    if (modalPanel) modalPanel.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-open');
    doc.body.style.overflow = '';

    var finish = function () { modal.hidden = true; };
    if (motionOff) finish();
    else window.setTimeout(finish, 300);

    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  function handleDownload() {
    if (platform === 'android') {
      window.location.href = STORE.play;
      return;
    }
    if (platform === 'ios') {
      if (STORE.appStore) {
        window.location.href = STORE.appStore;
        return;
      }
      openModal('دوامي قريبًا على App Store', 'التطبيق متاح الآن على Google Play');
      return;
    }
    openModal('حمّل دوامي على هاتفك', 'امسح الكود باستخدام كاميرا هاتفك');
  }

  Array.prototype.forEach.call(doc.querySelectorAll('[data-download]'), function (btn) {
    btn.addEventListener('click', handleDownload);
  });

  if (modal) {
    Array.prototype.forEach.call(modal.querySelectorAll('[data-modal-close]'), function (el) {
      el.addEventListener('click', closeModal);
    });

    modal.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeModal(); return; }
      if (e.key !== 'Tab' || !modalPanel) return;

      var focusables = modalPanel.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];

      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  // إذا صار رابط App Store متاحاً، تتحوّل الشارات إلى روابط حقيقية.
  if (STORE.appStore) {
    Array.prototype.forEach.call(doc.querySelectorAll('[data-store="ios"]'), function (badge) {
      var link = doc.createElement('a');
      link.className = badge.className.replace('store-badge--soon', '').trim();
      link.href = STORE.appStore;
      link.target = '_blank';
      link.rel = 'noopener';
      link.innerHTML = badge.innerHTML.replace('قريبًا على', 'حمّله من');
      badge.parentNode.replaceChild(link, badge);
    });
  }

  /* =========================================================
     4. الهيدر: حالة الالتصاق + قائمة الهاتف
     ========================================================= */
  var header = doc.getElementById('siteHeader');
  var nav = doc.getElementById('siteNav');
  var navToggle = doc.getElementById('navToggle');
  var navScrim = doc.getElementById('navScrim');

  function setNav(open) {
    if (!nav || !navToggle) return;
    nav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    if (navScrim) {
      if (open) {
        navScrim.hidden = false;
        requestAnimationFrame(function () { navScrim.classList.add('is-open'); });
      } else {
        navScrim.classList.remove('is-open');
        window.setTimeout(function () { navScrim.hidden = true; }, motionOff ? 0 : 300);
      }
    }
  }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      setNav(navToggle.getAttribute('aria-expanded') !== 'true');
    });
  }
  if (navScrim) navScrim.addEventListener('click', function () { setNav(false); });
  if (nav) {
    nav.addEventListener('click', function (e) {
      if (e.target.classList.contains('site-nav__link')) setNav(false);
    });
  }
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav && nav.classList.contains('is-open')) setNav(false);
  });

  /* =========================================================
     5. الكشف عند الدخول إلى الشاشة
     ========================================================= */
  var revealables = doc.querySelectorAll('.reveal');
  Array.prototype.forEach.call(revealables, function (el) {
    var d = el.getAttribute('data-reveal-delay');
    if (d) el.style.setProperty('--reveal-delay', d);
  });

  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    Array.prototype.forEach.call(revealables, function (el) { revealObserver.observe(el); });
  } else {
    Array.prototype.forEach.call(revealables, function (el) { el.classList.add('is-visible'); });
  }

  /* =========================================================
     6. ميلان الهاتف مع الماوس — مؤشر دقيق فقط
     ========================================================= */
  var stages = doc.querySelectorAll('[data-tilt]');

  if (stages.length && finePointer.matches && !motionOff) {
    var pointer = { x: 0, y: 0 };
    var tilting = false;

    var onPointerMove = function (e) {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;   // -1 .. 1
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (tilting) return;
      tilting = true;
      requestAnimationFrame(applyTilt);
    };

    var applyTilt = function () {
      tilting = false;
      Array.prototype.forEach.call(stages, function (stage) {
        var strength = parseFloat(stage.getAttribute('data-tilt-strength') || '1');
        stage.style.setProperty('--ry', (pointer.x * 7 * strength).toFixed(2) + 'deg');
        stage.style.setProperty('--rx', (-pointer.y * 5 * strength).toFixed(2) + 'deg');
        stage.style.setProperty('--px', (pointer.x * 10 * strength).toFixed(2));
        stage.style.setProperty('--py', (pointer.y * 8 * strength).toFixed(2));
      });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
  }

  /* =========================================================
     7. سرد القصة بالتمرير — تبديل لقطة الشاشة
     ========================================================= */
  var steps = doc.querySelectorAll('.step');
  var shots = doc.querySelectorAll('.phone--showcase .phone__screen');

  function showShot(name) {
    Array.prototype.forEach.call(shots, function (img) {
      img.classList.toggle('is-active', img.getAttribute('data-shot') === name);
    });
  }

  if (steps.length && 'IntersectionObserver' in window) {
    var activeStep = null;

    var stepObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        if (activeStep === entry.target) return;

        if (activeStep) activeStep.classList.remove('is-active');
        activeStep = entry.target;
        activeStep.classList.add('is-active');
        showShot(activeStep.getAttribute('data-step'));
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });

    Array.prototype.forEach.call(steps, function (step) { stepObserver.observe(step); });
  } else {
    Array.prototype.forEach.call(steps, function (step) { step.classList.add('is-active'); });
  }

  /* =========================================================
     8. دوران المدار مع التمرير
     ========================================================= */
  var orbitStage = doc.getElementById('orbitStage');
  var orbitTrack = doc.getElementById('orbitTrack');

  if (orbitStage && orbitTrack && !motionOff && 'IntersectionObserver' in window) {
    var orbitVisible = false;
    var orbitTicking = false;

    var updateOrbit = function () {
      orbitTicking = false;
      var rect = orbitStage.getBoundingClientRect();
      var vh = window.innerHeight || 1;
      // ‏0 عند دخول القسم من الأسفل، 1 عند خروجه من الأعلى.
      var progress = 1 - (rect.top + rect.height) / (vh + rect.height);
      progress = Math.max(0, Math.min(1, progress));

      var spin = (progress * 100 - 50).toFixed(2) + 'deg';
      orbitTrack.style.setProperty('--spin', spin);
      Array.prototype.forEach.call(orbitTrack.children, function (item) {
        item.style.setProperty('--spin', spin);
      });
    };

    var onOrbitScroll = function () {
      if (!orbitVisible || orbitTicking) return;
      orbitTicking = true;
      requestAnimationFrame(updateOrbit);
    };

    new IntersectionObserver(function (entries) {
      orbitVisible = entries[0].isIntersecting;
      if (orbitVisible) updateOrbit();
    }, { threshold: 0 }).observe(orbitStage);

    window.addEventListener('scroll', onOrbitScroll, { passive: true });
    window.addEventListener('resize', onOrbitScroll, { passive: true });
  }

  /* =========================================================
     9. حالة الهيدر + تمييز القسم الحالي
     ========================================================= */
  var navLinks = doc.querySelectorAll('.site-nav__link');
  var sections = [];
  Array.prototype.forEach.call(navLinks, function (link) {
    var id = link.getAttribute('href');
    if (!id || id.charAt(0) !== '#') return;
    var el = doc.querySelector(id);
    if (el) sections.push({ link: link, el: el });
  });

  var headerTicking = false;

  function onScroll() {
    headerTicking = false;
    var y = window.scrollY || window.pageYOffset;

    if (header) header.classList.toggle('is-stuck', y > 12);

    var current = null;
    var line = y + (window.innerHeight * 0.32);
    sections.forEach(function (s) {
      if (s.el.offsetTop <= line) current = s;
    });
    Array.prototype.forEach.call(navLinks, function (l) { l.classList.remove('is-current'); });
    if (current) current.link.classList.add('is-current');
  }

  window.addEventListener('scroll', function () {
    if (headerTicking) return;
    headerTicking = true;
    requestAnimationFrame(onScroll);
  }, { passive: true });
  onScroll();

  /* =========================================================
     10. تفاصيل صغيرة
     ========================================================= */
  var yearEl = doc.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
