/* 360 Academy — shared UI + demo booking engine */
(function () {
  'use strict';

  var doc = document;
  doc.documentElement.classList.add('js');

  var A = window.ACADEMY || { sessions: [], coaches: [], locations: [] };
  var $ = function (sel, ctx) { return (ctx || doc).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var WEEKDAYS = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  var WEEKDAYS_FULL = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
  var MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  var MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var SPORT = { tennis: 'Теннис', padel: 'Падел' };

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function money(n) {
    var num = Number(n);
    if (!isFinite(num)) return '—';
    return new Intl.NumberFormat('ru-RU').format(num) + ' ₽';
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dateKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseKey(key) { var p = key.split('-'); return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])); }
  function nextDate(days, from) {
    var base = from ? new Date(from) : new Date();
    base.setHours(0, 0, 0, 0);
    for (var i = 0; i < 21; i++) {
      var d = new Date(base);
      d.setDate(base.getDate() + i);
      if ((days || []).indexOf(d.getDay()) !== -1) return d;
    }
    return base;
  }
  function fmtShort(d) { return WEEKDAYS[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()]; }
  function fmtLong(d) { return WEEKDAYS_FULL[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS_GEN[d.getMonth()]; }
  function getCoach(id) { return A.coaches.filter(function (c) { return c.id === id; })[0]; }
  function getLocation(id) { return A.locations.filter(function (l) { return l.id === id; })[0]; }
  function hash(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
    return Math.abs(h);
  }
  function icon(name, cls) {
    return '<svg class="icon' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  }
  function avatar(coach) {
    if (!coach) return '<span class="avatar"></span>';
    var fit = coach.fit === 'contain' ? ' avatar--contain' : '';
    return '<span class="avatar' + fit + '"><img src="' + esc(coach.image) + '" alt="" loading="lazy"></span>';
  }

  /* ------------------------------------------------------------------
     Session cards
     ------------------------------------------------------------------ */
  function sessionCard(s) {
    var coach = getCoach(s.coachId) || {};
    var loc = getLocation(s.locationId) || {};
    var d = nextDate(s.days);
    var spots = s.format === 'Индивидуальная'
      ? 'Индивидуально'
      : (s.spots <= 2 ? 'Осталось ' + s.spots + ' места' : 'Есть места');
    return '' +
      '<article class="session-card" data-sport="' + s.sport + '">' +
        '<div class="session-card__top">' +
          '<span class="badge ' + (s.sport === 'padel' ? 'badge--padel' : '') + '"><span class="badge__dot"></span>' + SPORT[s.sport] + '</span>' +
          '<span class="session-card__tag">' + esc(s.level) + '</span>' +
        '</div>' +
        '<h3>' + esc(s.title) + '</h3>' +
        '<p class="session-card__desc">' + esc(s.desc) + '</p>' +
        '<div class="session-card__meta">' +
          '<span>' + s.duration + ' мин</span><span>' + esc(s.format) + '</span><span>' + esc(s.audience) + '</span>' +
        '</div>' +
        '<div class="session-card__schedule">' +
          '<div class="date-box"><b>' + d.getDate() + '</b><span>' + MONTHS[d.getMonth()] + '</span></div>' +
          '<div class="session-card__when"><b>' + WEEKDAYS[d.getDay()] + ' · ' + s.times[0] + '</b><span>' + esc(loc.name) + ' · ' + esc(loc.metro) + '</span></div>' +
        '</div>' +
        '<div class="session-card__coach">' + avatar(coach) +
          '<div><b>' + esc(coach.name || 'Тренер 360') + '</b><span>' + esc(coach.rank || '') + '</span></div>' +
        '</div>' +
        '<div class="session-card__footer">' +
          '<div><div class="price">' + money(s.price) + ' <span>/ чел.</span></div><div class="session-card__spots' + (s.spots <= 2 && s.format !== 'Индивидуальная' ? ' is-low' : '') + '">' + spots + '</div></div>' +
          '<button class="btn btn--primary" type="button" data-book="' + s.id + '">Записаться ' + icon('arrow') + '</button>' +
        '</div>' +
      '</article>';
  }

  function coachCard(c) {
    var contain = c.fit === 'contain' ? ' coach-card--contain' : '';
    return '' +
      '<article class="coach-card' + contain + '">' +
        '<div class="coach-card__media">' +
          '<span class="coach-card__sport">' + SPORT[c.sport] + '</span>' +
          '<img src="' + esc(c.image) + '" alt="' + esc(c.name) + '" loading="lazy">' +
        '</div>' +
        '<div class="coach-card__body">' +
          '<h3>' + esc(c.name) + '</h3>' +
          '<div class="coach-card__role">' + esc(c.role) + '</div>' +
          '<p>' + esc(c.short) + '</p>' +
          '<div class="coach-card__tags">' + c.tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' +
          '<button class="coach-card__more" type="button" data-coach="' + c.id + '">Подробнее ' + icon('arrow') + '</button>' +
        '</div>' +
      '</article>';
  }

  function locationRow(l) {
    return '<a class="loc-row" href="training.html?location=' + encodeURIComponent(l.id) + '">' +
      '<div class="loc-row__main"><b>' + esc(l.name) + '</b><span>' + esc(l.metro) + ' · ' + esc(l.address) + '</span></div>' +
      '<span class="loc-row__price">' + esc(l.price) + '</span>' +
      icon('arrow') +
    '</a>';
  }

  function renderFeatured() {
    var wrap = $('#featuredSessions');
    if (!wrap) return;
    var items = A.sessions.filter(function (s) { return s.featured; }).slice(0, 3);
    wrap.innerHTML = items.map(sessionCard).join('');
  }

  function renderHomeLocations() {
    var tennis = $('#homeTennisLocations');
    var padel = $('#homePadelLocations');
    if (tennis) tennis.innerHTML = A.locations.filter(function (l) { return l.sport === 'tennis'; }).slice(0, 2).map(locationRow).join('');
    if (padel) padel.innerHTML = A.locations.filter(function (l) { return l.sport === 'padel'; }).slice(0, 4).map(locationRow).join('');
  }

  /* ------------------------------------------------------------------
     Coach tabs / grids
     ------------------------------------------------------------------ */
  function renderHomeCoaches(sport) {
    var wrap = $('#homeCoaches');
    if (!wrap) return;
    var list = A.coaches.filter(function (c) { return c.sport === sport; }).slice(0, 4);
    var html = list.map(coachCard).join('');
    if (list.length < 4) {
      html += '<article class="coach-card coach-card--cta"><div class="coach-card__body">' +
        '<span class="eyebrow"><span>360</span> Падел-команда</span>' +
        '<h3>Падел — отдельная история</h3>' +
        '<p>В падел-команде 2 тренера и приглашённые игроки. Подберём тренера под ваш уровень и корт.</p>' +
        '<a class="btn btn--ghost btn--sm" href="team.html">Познакомиться ' + icon('arrow') + '</a>' +
        '</div></article>';
    }
    wrap.innerHTML = html;
  }

  function renderTeamGrid(sport) {
    var wrap = $('#teamGrid');
    if (!wrap) return;
    wrap.innerHTML = A.coaches.filter(function (c) { return c.sport === sport; }).map(coachCard).join('');
  }

  function initTabs() {
    var tabs = $$('[data-team-tab]');
    if (!tabs.length) return;
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var group = tab.parentElement;
        $$('[data-team-tab]', group).forEach(function (t) {
          t.classList.toggle('is-active', t === tab);
          t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
        });
        var sport = tab.getAttribute('data-team-tab');
        renderHomeCoaches(sport);
        renderTeamGrid(sport);
      });
    });
    renderHomeCoaches('tennis');
    renderTeamGrid('tennis');
  }

  /* ------------------------------------------------------------------
     Loader / header / reveal / counters
     ------------------------------------------------------------------ */
  function initLoader() {
    var finish = function () { doc.body.classList.add('is-loaded'); };
    if (doc.readyState === 'complete') setTimeout(finish, 420);
    else window.addEventListener('load', function () { setTimeout(finish, 420); });
    setTimeout(finish, 2600);
  }

  function initHeader() {
    var body = doc.body;
    var header = $('#siteHeader');
    var progress = $('#scrollProgress');
    var toTop = $('#toTop');
    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      if (header) header.classList.toggle('is-scrolled', y > 24);
      if (toTop) toTop.classList.toggle('is-visible', y > 620);
      if (progress) {
        var max = doc.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });

    var page = (location.pathname.split('/').pop() || 'index.html');
    $$('.main-nav a, .mobile-menu__nav a').forEach(function (a) {
      var href = a.getAttribute('href') || '';
      if (href && href.indexOf('#') !== 0 && href.split('?')[0] === page) a.classList.add('is-active');
    });

    var burger = $('.burger');
    var menu = $('#mobileMenu');
    var closeBtn = $('[data-close-menu]');
    function setMenu(open) {
      if (!menu) return;
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
      body.classList.toggle('no-scroll', open);
      if (burger) {
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      }
      if (open && closeBtn) setTimeout(function () { closeBtn.focus(); }, 120);
    }
    if (burger) burger.addEventListener('click', function () { setMenu(!menu.classList.contains('is-open')); });
    if (closeBtn) closeBtn.addEventListener('click', function () { setMenu(false); });
    if (menu) $$('a, button[data-open-booking], button[data-open-bookings]', menu).forEach(function (el) {
      el.addEventListener('click', function () { setMenu(false); });
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu && menu.classList.contains('is-open')) setMenu(false);
    });
    window.__closeMobileMenu = function () { setMenu(false); };
  }

  function initReveal() {
    var items = $$('.reveal');
    if (!items.length) return;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  function initCounters() {
    var items = $$('[data-count]');
    if (!items.length) return;
    function animate(el) {
      var target = Number(el.getAttribute('data-count'));
      var suffix = el.getAttribute('data-suffix') || '';
      if (reduceMotion) { el.textContent = target + suffix; return; }
      var start = performance.now();
      var dur = 1500;
      function tick(now) {
        var p = Math.min(1, (now - start) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * e) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    if (!('IntersectionObserver' in window)) { items.forEach(animate); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { animate(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.5 });
    items.forEach(function (el) { io.observe(el); });
  }

  function initParallax() {
    if (reduceMotion || window.innerWidth < 900) return;
    var items = $$('[data-parallax]');
    var visual = $('[data-tilt]');
    var raf = null;
    function onScroll() {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        var y = window.scrollY || window.pageYOffset;
        items.forEach(function (el) {
          var speed = Number(el.getAttribute('data-parallax')) || 0.03;
          el.style.transform = 'translate3d(0,' + (y * speed) + 'px,0)';
        });
        raf = null;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    if (visual) {
      visual.addEventListener('mousemove', function (e) {
        var r = visual.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        visual.style.transform = 'perspective(900px) rotateX(' + (-y * 3) + 'deg) rotateY(' + (x * 3) + 'deg)';
      });
      visual.addEventListener('mouseleave', function () { visual.style.transform = ''; });
    }
  }

  function initAccordion() {
    $$('.accordion__trigger').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = btn.closest('.accordion__item');
        var open = item.classList.contains('is-open');
        var parent = item.parentElement;
        $$('.accordion__item.is-open', parent).forEach(function (other) {
          if (other !== item) {
            other.classList.remove('is-open');
            var t = $('.accordion__trigger', other);
            if (t) t.setAttribute('aria-expanded', 'false');
          }
        });
        item.classList.toggle('is-open', !open);
        btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      });
    });
  }

  function initPageTransition() {
    doc.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a) return;
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#' || a.target === '_blank' || a.hasAttribute('download')) return;
      if (href.indexOf('mailto:') === 0 || href.indexOf('tel:') === 0 || href.indexOf('http') === 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      doc.body.classList.add('is-leaving');
      setTimeout(function () { location.href = href; }, reduceMotion ? 0 : 260);
    });
  }

  /* ------------------------------------------------------------------
     Home finder
     ------------------------------------------------------------------ */
  function initFinder() {
    var form = $('#homeFinder');
    if (!form) return;
    var select = $('#finderLocation');
    if (select) {
      var groups = { tennis: 'Теннис', padel: 'Падел' };
      Object.keys(groups).forEach(function (sport) {
        var og = doc.createElement('optgroup');
        og.label = groups[sport];
        A.locations.filter(function (l) { return l.sport === sport; }).forEach(function (l) {
          var opt = doc.createElement('option');
          opt.value = l.id;
          opt.textContent = l.name;
          og.appendChild(opt);
        });
        select.appendChild(og);
      });
    }
    var count = $('#finderCount');
    function current() {
      var fd = new FormData(form);
      return {
        sport: fd.get('sport') || 'tennis',
        level: fd.get('level') || '',
        format: fd.get('format') || '',
        location: fd.get('location') || ''
      };
    }
    function updateCount() {
      if (!count) return;
      var f = current();
      var n = A.sessions.filter(function (s) {
        return s.sport === f.sport &&
          (!f.level || s.level === f.level) &&
          (!f.format || s.format === f.format) &&
          (!f.location || s.locationId === f.location);
      }).length;
      count.textContent = n;
    }
    form.addEventListener('change', updateCount);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = current();
      var params = new URLSearchParams();
      Object.keys(f).forEach(function (k) { if (f[k]) params.set(k, f[k]); });
      location.href = 'training.html' + (params.toString() ? '?' + params.toString() : '');
    });
    updateCount();
  }

  /* ------------------------------------------------------------------
     Modal shell / toast
     ------------------------------------------------------------------ */
  var modalEl = null;
  var modalReturnFocus = null;

  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = doc.createElement('div');
    modalEl.className = 'modal';
    modalEl.id = 'appModal';
    modalEl.innerHTML = '' +
      '<div class="modal__backdrop" data-modal-close></div>' +
      '<div class="modal__dialog" role="dialog" aria-modal="true" aria-label="Окно">' +
        '<button class="modal__close" type="button" data-modal-close aria-label="Закрыть">' + icon('close') + '</button>' +
        '<div class="modal__content" id="modalContent"></div>' +
      '</div>';
    doc.body.appendChild(modalEl);
    modalEl.addEventListener('click', function (e) {
      if (e.target.closest('[data-modal-close]')) closeModal();
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modalEl.classList.contains('is-open')) closeModal();
    });
    return modalEl;
  }

  function openModal(html, extraClass) {
    ensureModal();
    modalReturnFocus = doc.activeElement;
    $('#modalContent').innerHTML = html;
    modalEl.className = 'modal is-open' + (extraClass ? ' ' + extraClass : '');
    doc.body.classList.add('no-scroll');
    setTimeout(function () {
      var focusable = $('.modal__dialog button, .modal__dialog input, .modal__dialog a');
      if (focusable) focusable.focus({ preventScroll: true });
    }, 260);
  }

  function closeModal() {
    if (!modalEl) return;
    modalEl.classList.remove('is-open');
    doc.body.classList.remove('no-scroll');
    if (window.__closeMobileMenu) window.__closeMobileMenu();
    if (modalReturnFocus && modalReturnFocus.focus) modalReturnFocus.focus({ preventScroll: true });
    setTimeout(function () {
      if (modalEl && !modalEl.classList.contains('is-open')) $('#modalContent').innerHTML = '';
    }, 380);
  }

  function openPrivacy() {
    openModal('' +
      '<div class="legal">' +
        '<div class="eyebrow"><span>360</span> Документы</div>' +
        '<h2>Политика конфиденциальности</h2>' +
        '<p class="legal__meta">Редакция от 1 декабря 2026 года</p>' +
        '<h3>1. Общие положения</h3>' +
        '<p>Настоящая политика описывает, как 360 Academy (ИП Долонц Весна Ратковна, ОГРНИП 325774600468288, ИНН 772987831984) обрабатывает персональные данные посетителей сайта.</p>' +
        '<h3>2. Какие данные мы получаем</h3>' +
        '<p>Имя, номер телефона, комментарий и выбранную тренировку — только то, что вы указываете в форме записи или заявки.</p>' +
        '<h3>3. Где хранятся данные</h3>' +
        '<p>На этом сайте нет серверной обработки: заявки и записи сохраняются локально в вашем браузере (localStorage) и не отправляются в академию автоматически. Чтобы подтвердить запись, свяжитесь с нами по телефону, в WhatsApp или Telegram.</p>' +
        '<h3>4. Цели обработки</h3>' +
        '<p>Подбор тренировки, подтверждение записи и связь по вашему запросу. Данные не передаются третьим лицам и не используются для рекламы.</p>' +
        '<h3>5. Ваши права</h3>' +
        '<p>Вы можете удалить записи в разделе «Мои записи» или написать на <a href="mailto:academia360@yandex.ru">academia360@yandex.ru</a>, чтобы отозвать согласие.</p>' +
        '<h3>6. Внешние сервисы</h3>' +
        '<p>Переходя по ссылкам WhatsApp и Telegram, вы принимаете политики этих сервисов. Сайт не использует рекламные cookies и трекеры.</p>' +
        '<button class="btn btn--primary" type="button" data-modal-close>Понятно ' + icon('arrow') + '</button>' +
      '</div>', 'legal-modal');
  }

  var toastTimer = null;
  function toast(message) {
    var el = $('#appToast');
    if (!el) {
      el = doc.createElement('div');
      el.id = 'appToast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      doc.body.appendChild(el);
    }
    el.innerHTML = icon('check') + '<span>' + esc(message) + '</span>';
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-visible'); }, 3600);
  }

  /* ------------------------------------------------------------------
     Date helpers for booking
     ------------------------------------------------------------------ */
  function upcomingDates(days, count) {
    var out = [];
    var base = new Date();
    base.setHours(0, 0, 0, 0);
    for (var i = 0; i < 60 && out.length < count; i++) {
      var d = new Date(base);
      d.setDate(base.getDate() + i);
      if ((days || []).indexOf(d.getDay()) !== -1) out.push(d);
    }
    return out;
  }

  function slotTaken(session, key, time) {
    return hash(session.id + '|' + key + '|' + time) % 5 === 0;
  }

  function fmtPhoneValue(value) {
    var digits = String(value || '').replace(/\D/g, '');
    if (digits.charAt(0) === '8') digits = '7' + digits.slice(1);
    if (digits.charAt(0) !== '7') digits = '7' + digits;
    digits = digits.slice(0, 11);
    var p = digits.slice(1);
    var out = '+7';
    if (p.length) out += ' (' + p.slice(0, 3);
    if (p.length >= 3) out += ')';
    if (p.length > 3) out += ' ' + p.slice(3, 6);
    if (p.length > 6) out += '-' + p.slice(6, 8);
    if (p.length > 8) out += '-' + p.slice(8, 10);
    return out;
  }

  function bindPhoneMask(root) {
    $$('[data-phone]', root || doc).forEach(function (input) {
      if (input.__masked) return;
      input.__masked = true;
      input.addEventListener('input', function () {
        input.value = fmtPhoneValue(input.value);
      });
      input.addEventListener('focus', function () {
        if (!input.value) input.value = '+7 (';
      });
      input.addEventListener('blur', function () {
        if (input.value.replace(/\D/g, '').length <= 1) input.value = '';
      });
    });
  }

  /* ------------------------------------------------------------------
     Bookings storage
     ------------------------------------------------------------------ */
  var STORE_KEY = 'academy360.bookings.v1';

  function readBookings() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      var list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }
  function writeBookings(list) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (e) {}
  }
  function makeId() {
    return '360-' + Date.now().toString(36).slice(-5).toUpperCase() + '-' + Math.floor(Math.random() * 90 + 10);
  }

  function icsDate(date, time, addMinutes) {
    var p = time.split(':');
    var d = new Date(date.getFullYear(), date.getMonth(), date.getDate(), Number(p[0]), Number(p[1]));
    if (addMinutes) d.setMinutes(d.getMinutes() + addMinutes);
    return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00';
  }
  function icsEscape(text) {
    return String(text || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  }
  function downloadICS(booking) {
    var session = A.sessions.filter(function (s) { return s.id === booking.sessionId; })[0] || {};
    var loc = getLocation(booking.locationId) || {};
    var date = parseKey(booking.dateKey);
    var start = icsDate(date, booking.time, 0);
    var end = icsDate(date, booking.time, session.duration || 60);
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//360 Academy//Booking//RU',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:' + booking.id + '@360academy.demo',
      'DTSTAMP:' + stamp,
      'DTSTART;TZID=Europe/Moscow:' + start,
      'DTEND;TZID=Europe/Moscow:' + end,
      'SUMMARY:' + icsEscape('360 Academy · ' + (session.title || 'Тренировка')),
      'LOCATION:' + icsEscape((loc.name || '') + ', ' + (loc.address || '')),
      'DESCRIPTION:' + icsEscape('Запись ' + booking.id + '. Тренер: ' + ((getCoach(session.coachId) || {}).name || '360 Academy') + '. Оплата на месте.'),
      'BEGIN:VALARM',
      'TRIGGER:-PT12H',
      'ACTION:DISPLAY',
      'DESCRIPTION:' + icsEscape('Тренировка в 360 Academy'),
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ];
    var blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = doc.createElement('a');
    a.href = url;
    a.download = '360-academy-' + booking.dateKey + '.ics';
    doc.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    toast('Файл календаря скачан');
  }

  /* ------------------------------------------------------------------
     Booking modal
     ------------------------------------------------------------------ */
  var bk = { sessionId: null, dateKey: '', time: '', firstTime: false };

  function sessionPrice(s) {
    if (!s) return 0;
    return bk.firstTime ? Math.round(s.price * 0.5 / 100) * 100 : s.price;
  }

  function renderBookingTimes() {
    var s = A.sessions.filter(function (x) { return x.id === bk.sessionId; })[0];
    var wrap = $('#bkTimes');
    if (!s || !wrap) return;
    wrap.innerHTML = s.times.map(function (t) {
      var taken = slotTaken(s, bk.dateKey, t);
      return '<button class="time-chip' + (bk.time === t ? ' is-active' : '') + '" type="button" data-time="' + t + '"' +
        (taken ? ' disabled aria-disabled="true"' : '') + '>' + t + '</button>';
    }).join('');
  }

  function updateBookingSummary() {
    var s = A.sessions.filter(function (x) { return x.id === bk.sessionId; })[0];
    var priceEl = $('#bkPrice');
    var totalEl = $('#bkTotal');
    if (!s) return;
    if (priceEl) priceEl.textContent = money(s.price);
    if (totalEl) totalEl.textContent = money(sessionPrice(s));
    var hint = $('#bkDiscountHint');
    if (hint) hint.style.display = bk.firstTime ? 'block' : 'none';
  }

  function renderBookingDates() {
    var s = A.sessions.filter(function (x) { return x.id === bk.sessionId; })[0];
    var wrap = $('#bkDates');
    if (!s || !wrap) return;
    var dates = upcomingDates(s.days, 10);
    if (!dates.length) dates = upcomingDates([1, 2, 3, 4, 5, 6, 0], 10);
    if (!bk.dateKey) bk.dateKey = dateKey(dates[0]);
    wrap.innerHTML = dates.map(function (d) {
      return '<button class="date-chip' + (dateKey(d) === bk.dateKey ? ' is-active' : '') + '" type="button" data-date="' + dateKey(d) + '">' +
        '<span>' + WEEKDAYS[d.getDay()] + '</span>' +
        '<b>' + d.getDate() + '</b>' +
        '<small>' + MONTHS[d.getMonth()] + '</small>' +
      '</button>';
    }).join('');
  }

  function bookingStep(n) {
    $$('.booking__step').forEach(function (step) {
      step.classList.toggle('is-active', step.getAttribute('data-step') === String(n));
    });
    $$('.step').forEach(function (step, i) {
      var idx = i + 1;
      step.classList.toggle('is-active', idx === n);
      step.classList.toggle('is-done', idx < n);
    });
  }

  function openBooking(sessionId) {
    var s = A.sessions.filter(function (x) { return x.id === sessionId; })[0];
    if (!s) { toast('Тренировка не найдена'); return; }
    var coach = getCoach(s.coachId) || {};
    var loc = getLocation(s.locationId) || {};
    bk = { sessionId: sessionId, dateKey: '', time: '', firstTime: false };

    var html = '' +
      '<div class="booking">' +
        '<aside class="booking__aside">' +
          '<span class="booking__sport">' + (s.sport === 'padel' ? 'Падел' : 'Теннис') + ' · ' + esc(s.level) + '</span>' +
          '<h2>Запись<br>на тренировку</h2>' +
          '<div class="booking__session">' +
            '<h3>' + esc(s.title) + '</h3>' +
            '<div class="booking__session-row">' + icon('clock') + '<div><b>' + s.duration + ' минут</b>' + esc(s.format) + ' · ' + esc(s.audience) + '</div></div>' +
            '<div class="booking__session-row">' + icon('pin') + '<div><b>' + esc(loc.name || 'Корт 360') + '</b>' + esc(loc.metro || '') + '</div></div>' +
            '<div class="booking__session-row">' + icon('users') + '<div><b>' + esc(coach.name || 'Тренер 360') + '</b>' + esc(coach.role || '') + '</div></div>' +
          '</div>' +
          '<div class="booking__benefits">' +
            '<div class="booking__benefit">' + icon('check') + '<span>Первое занятие — скидка 50% для новых игроков</span></div>' +
            '<div class="booking__benefit">' + icon('check') + '<span>Оплата на месте. Ракетку выдадим, если своей нет</span></div>' +
            '<div class="booking__benefit">' + icon('check') + '<span>Перенос бесплатно за 12 часов</span></div>' +
          '</div>' +
        '</aside>' +

        '<div class="booking__main">' +
          '<div class="steps" aria-hidden="true">' +
            '<span class="step is-active"><span>1</span>Время</span><i class="step-line"></i>' +
            '<span class="step"><span>2</span>Контакты</span><i class="step-line"></i>' +
            '<span class="step"><span>3</span>Готово</span>' +
          '</div>' +

          '<div class="booking__step is-active" data-step="1">' +
            '<h3>Выберите время</h3>' +
            '<p>Ближайшие даты по расписанию. Серым отмечены занятые слоты.</p>' +
            '<div class="date-scroll" id="bkDates"></div>' +
            '<div class="time-grid" id="bkTimes"></div>' +
            '<div class="booking-note">' + icon('clock') + '<div><b>Не подходит время?</b><span>Напишите в WhatsApp — предложим другой слот или корт.</span></div><a class="text-link" href="https://wa.me/79067360360" target="_blank" rel="noopener">Написать ' + icon('arrow') + '</a></div>' +
            '<div class="form-status is-error" id="bkError1" style="display:none">Выберите дату и время</div>' +
            '<div class="booking__actions">' +
              '<span></span>' +
              '<button class="btn btn--primary" type="button" id="bkNext1" disabled>Далее ' + icon('arrow') + '</button>' +
            '</div>' +
          '</div>' +

          '<form class="booking__step booking-form" data-step="2" id="bkForm" novalidate>' +
            '<h3>Ваши контакты</h3>' +
            '<p>Подтвердим запись звонком или в мессенджере в течение дня.</p>' +
            '<div class="booking-summary">' +
              '<div><span>Тренировка</span><b>' + esc(s.title) + '</b></div>' +
              '<div><span>Когда</span><b id="bkSummaryWhen">—</b></div>' +
              '<div><span>Локация</span><b>' + esc(loc.name || '') + '</b></div>' +
              '<div><span>Стоимость</span><b id="bkPrice">' + money(s.price) + '</b></div>' +
              '<div class="total"><span>К оплате</span><b id="bkTotal">' + money(s.price) + '</b></div>' +
              '<div id="bkDiscountHint" style="display:none"><span>Скидка первого занятия</span><b>−50%</b></div>' +
            '</div>' +
            '<label class="first-time"><input type="checkbox" name="firstTime" id="bkFirstTime"><span>Я впервые в 360 Academy — примените <b>скидку 50%</b></span></label>' +
            '<div class="form-row">' +
              '<label class="input-field"><span>Имя</span><input type="text" name="name" placeholder="Как к вам обращаться" autocomplete="name" required></label>' +
              '<label class="input-field"><span>Телефон</span><input type="tel" name="phone" placeholder="+7 (___) ___-__-__" autocomplete="tel" data-phone required></label>' +
            '</div>' +
            '<label class="input-field"><span>Комментарий <em>необязательно</em></span><textarea name="comment" rows="2" placeholder="Уровень игры, инвентарь, вопрос"></textarea></label>' +
            '<label class="check-field"><input type="checkbox" name="consent" required><span>Согласен с <a href="#privacy">политикой обработки персональных данных</a></span></label>' +
            '<div class="form-status" id="bkStatus" role="status" aria-live="polite"></div>' +
            '<div class="booking__actions">' +
              '<button class="booking__back" type="button" id="bkBack1">' + icon('arrow') + ' Назад</button>' +
              '<button class="btn btn--primary" type="submit">Подтвердить запись ' + icon('check') + '</button>' +
            '</div>' +
          '</form>' +

          '<div class="booking__step" data-step="3">' +
            '<div class="booking-success">' +
              '<span class="success-check">' + icon('check') + '</span>' +
              '<h3>Вы записаны</h3>' +
              '<p id="bkSuccessText">Мы отправим подтверждение и напомним за 12 часов до тренировки.</p>' +
              '<span class="booking-success__id" id="bkSuccessId">360-XXXXX</span>' +
              '<div class="booking-success__actions">' +
                '<button class="btn btn--ghost" type="button" id="bkICS">' + icon('download') + ' В календарь</button>' +
                '<button class="btn btn--primary" type="button" id="bkMyBookings">Мои записи</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    openModal(html, 'booking-modal');
    renderBookingDates();
    renderBookingTimes();
    bindPhoneMask($('#appModal'));

    $('#bkDates').addEventListener('click', function (e) {
      var chip = e.target.closest('[data-date]');
      if (!chip) return;
      bk.dateKey = chip.getAttribute('data-date');
      bk.time = '';
      renderBookingDates();
      renderBookingTimes();
      syncNext1();
    });
    $('#bkTimes').addEventListener('click', function (e) {
      var chip = e.target.closest('[data-time]');
      if (!chip || chip.disabled) return;
      bk.time = chip.getAttribute('data-time');
      renderBookingTimes();
      syncNext1();
    });
    $('#bkNext1').addEventListener('click', function () {
      if (!bk.dateKey || !bk.time) return;
      var d = parseKey(bk.dateKey);
      $('#bkSummaryWhen').textContent = fmtLong(d) + ', ' + bk.time;
      bookingStep(2);
      setTimeout(function () { var f = $('#bkForm input[name="name"]'); if (f) f.focus({ preventScroll: true }); }, 60);
    });
    $('#bkBack1').addEventListener('click', function () { bookingStep(1); });
    $('#bkFirstTime').addEventListener('change', function () {
      bk.firstTime = this.checked;
      updateBookingSummary();
    });
    $('#bkForm').addEventListener('submit', function (e) {
      e.preventDefault();
      submitBooking();
    });
  }

  function syncNext1() {
    var btn = $('#bkNext1');
    var err = $('#bkError1');
    if (!btn) return;
    btn.disabled = !(bk.dateKey && bk.time);
    if (err && !btn.disabled) err.style.display = 'none';
  }

  function submitBooking() {
    var form = $('#bkForm');
    var s = A.sessions.filter(function (x) { return x.id === bk.sessionId; })[0];
    var status = $('#bkStatus');
    if (!form || !s) return;
    var name = form.elements.name;
    var phone = form.elements.phone;
    var consent = form.elements.consent;
    var ok = true;

    $$('.input-field', form).forEach(function (f) { f.classList.remove('is-error'); });

    if (name.value.trim().length < 2) {
      name.closest('.input-field').classList.add('is-error'); ok = false;
    }
    if (phone.value.replace(/\D/g, '').length < 11) {
      phone.closest('.input-field').classList.add('is-error'); ok = false;
    }
    if (!consent.checked) ok = false;

    if (!ok) {
      status.className = 'form-status is-error';
      status.textContent = consent.checked
        ? 'Проверьте имя и телефон — номер должен быть полным.'
        : 'Нужно согласие на обработку персональных данных.';
      return;
    }
    if (!bk.dateKey || !bk.time) {
      bookingStep(1);
      status.textContent = '';
      return;
    }

    var booking = {
      id: makeId(),
      sessionId: s.id,
      title: s.title,
      sport: s.sport,
      dateKey: bk.dateKey,
      time: bk.time,
      duration: s.duration,
      locationId: s.locationId,
      coachId: s.coachId,
      name: name.value.trim(),
      phone: phone.value.trim(),
      firstTime: bk.firstTime,
      price: sessionPrice(s),
      createdAt: new Date().toISOString()
    };
    var list = readBookings();
    list.unshift(booking);
    writeBookings(list);

    var d = parseKey(bk.dateKey);
    $('#bkSuccessId').textContent = 'Запись ' + booking.id;
    $('#bkSuccessText').innerHTML = esc(s.title) + ' · ' + fmtLong(d) + ', ' + bk.time +
      '<br>' + esc((getLocation(s.locationId) || {}).name || '') + '. Подтверждение придёт на ' + esc(booking.phone) + '.';
    bookingStep(3);
    status.textContent = '';

    $('#bkICS').addEventListener('click', function () { downloadICS(booking); });
    $('#bkMyBookings').addEventListener('click', function () { openBookings(); });
    toast('Запись создана — ждём вас на корте');
    updateBookingCount();

    var ownerForm = $('#bookingFormHost');
    if (ownerForm) {
      ownerForm.reset();
      var fs = $('#bookingStatus');
      if (fs) { fs.className = 'form-status is-success'; fs.textContent = 'Заявка принята. Мы свяжемся с вами в течение дня.'; }
    }
  }

  function formatBookingWhen(b) {
    var d = parseKey(b.dateKey);
    return fmtLong(d) + ', ' + b.time;
  }

  function openBookings() {
    var list = readBookings();
    var html = '' +
      '<div class="bookings">' +
        '<h2>Мои записи</h2>' +
        '<p>' + (list.length ? 'Записи хранятся в этом браузере — демо-режим.' : 'Здесь появятся ваши тренировки.') + '</p>' +
        '<div class="booking-list" id="bookingList"></div>' +
      '</div>';
    openModal(html, 'bookings-modal');
    renderBookingsList();
  }

  function renderBookingsList() {
    var wrap = $('#bookingList');
    if (!wrap) return;
    var list = readBookings();
    if (!list.length) {
      wrap.innerHTML = '<div class="bookings-empty">' + icon('calendar') +
        '<b>Пока пусто</b>Выберите тренировку — и она появится здесь.</div>';
      return;
    }
    wrap.innerHTML = list.map(function (b) {
      var loc = getLocation(b.locationId) || {};
      return '<div class="booking-item">' +
        '<div class="booking-item__main">' +
          '<b>' + esc(b.title) + '</b>' +
          '<span>' + fmtShort(parseKey(b.dateKey)) + ', ' + b.time + ' · ' + esc(loc.name || '') + '</span>' +
          '<span>Код ' + esc(b.id) + ' · ' + (b.firstTime ? 'скидка 50% · ' : '') + money(b.price) + '</span>' +
        '</div>' +
        '<button class="booking-item__cancel" type="button" data-cancel="' + b.id + '" aria-label="Отменить запись">' + icon('trash') + '</button>' +
      '</div>';
    }).join('');
    if (!wrap.__bound) {
      wrap.__bound = true;
      wrap.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-cancel]');
        if (!btn) return;
        var id = btn.getAttribute('data-cancel');
        var next = readBookings().filter(function (b) { return b.id !== id; });
        writeBookings(next);
        renderBookingsList();
        updateBookingCount();
        toast('Запись отменена');
      });
    }
  }

  function updateBookingCount() {
    var n = readBookings().length;
    $$('[data-bookings-count]').forEach(function (el) { el.textContent = n > 0 ? String(n) : ''; });
  }

  /* ------------------------------------------------------------------
     Coach profile modal
     ------------------------------------------------------------------ */
  function openCoach(id) {
    var c = A.coaches.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    var html = '' +
      '<div class="coach-profile">' +
        '<div class="coach-profile__media' + (c.fit === 'contain' ? ' is-contain' : '') + '">' +
          '<img src="' + esc(c.image) + '" alt="' + esc(c.name) + '">' +
        '</div>' +
        '<div class="coach-profile__body">' +
          '<span class="coach-profile__sport">' + SPORT[c.sport] + ' · 360 Academy</span>' +
          '<h2>' + esc(c.name) + '</h2>' +
          '<div class="coach-profile__role">' + esc(c.role) + '</div>' +
          '<p class="coach-profile__quote">«' + esc(c.quote) + '»</p>' +
          '<ul class="coach-profile__list">' + c.achievements.map(function (a) {
            return '<li>' + icon('check') + '<span>' + esc(a) + '</span></li>';
          }).join('') + '</ul>' +
          '<div class="coach-profile__tags">' + c.tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' +
          '<div class="coach-profile__actions">' +
            '<button class="btn btn--primary" type="button" data-open-booking="' +
              (c.sport === 'padel' ? 'padel-first' : 'tennis-first') + '">Записаться к тренеру ' + icon('arrow') + '</button>' +
            '<a class="btn btn--ghost" href="training.html?sport=' + c.sport + '">Тренировки ' + icon('arrow') + '</a>' +
          '</div>' +
        '</div>' +
      '</div>';
    openModal(html, 'coach-modal');
  }

  /* ------------------------------------------------------------------
     Contact form
     ------------------------------------------------------------------ */
  function initContactForm() {
    var form = $('#contactForm');
    if (!form) return;
    bindPhoneMask(form);
    var status = $('#contactStatus');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name;
      var phone = form.elements.phone;
      var consent = form.elements.consent;
      var ok = true;
      $$('.input-field', form).forEach(function (f) { f.classList.remove('is-error'); });
      if (name.value.trim().length < 2) { name.closest('.input-field').classList.add('is-error'); ok = false; }
      if (phone.value.replace(/\D/g, '').length < 11) { phone.closest('.input-field').classList.add('is-error'); ok = false; }
      if (!consent.checked) ok = false;
      if (!ok) {
        status.className = 'form-status is-error';
        status.textContent = consent.checked
          ? 'Проверьте имя и телефон — номер должен быть полным.'
          : 'Отметьте согласие на обработку персональных данных.';
        return;
      }
      try {
        var leads = JSON.parse(localStorage.getItem('academy360.leads.v1') || '[]');
        if (!Array.isArray(leads)) leads = [];
        leads.unshift({
          name: name.value.trim(),
          phone: phone.value.trim(),
          sport: form.elements.sport ? form.elements.sport.value : '',
          message: form.elements.message ? form.elements.message.value.trim() : '',
          createdAt: new Date().toISOString()
        });
        localStorage.setItem('academy360.leads.v1', JSON.stringify(leads.slice(0, 40)));
      } catch (err) {}
      form.reset();
      status.className = 'form-status is-success';
      status.textContent = 'Заявка отправлена. Перезвоним в течение дня и подберём тренировку.';
      toast('Заявка отправлена');
    });
  }

  /* ------------------------------------------------------------------
     Training catalog
     ------------------------------------------------------------------ */
  var catalog = { sport: '', level: '', format: '', audience: '', location: '', sort: 'featured' };

  function initCatalog() {
    var grid = $('#catalogGrid');
    if (!grid) return;

    var params = new URLSearchParams(location.search);
    ['sport', 'level', 'format', 'audience', 'location'].forEach(function (key) {
      var v = params.get(key);
      if (v) catalog[key] = v;
    });
    if (catalog.sport && ['tennis', 'padel'].indexOf(catalog.sport) === -1) catalog.sport = '';

    var locSelect = $('#catalogLocation');
    if (locSelect) {
      locSelect.innerHTML = '<option value="">Любая локация</option>' +
        ['tennis', 'padel'].map(function (sport) {
          return '<optgroup label="' + SPORT[sport] + '">' +
            A.locations.filter(function (l) { return l.sport === sport; }).map(function (l) {
              return '<option value="' + l.id + '">' + esc(l.name) + '</option>';
            }).join('') + '</optgroup>';
        }).join('');
      locSelect.value = catalog.location;
    }

    $$('[data-filter]').forEach(function (btn) {
      if (btn.tagName === 'SELECT') return;
      var key = btn.getAttribute('data-filter');
      if (key === 'location') return;
      btn.classList.toggle('is-active', (btn.getAttribute('data-value') || '') === (catalog[key] || ''));
    });

    function results() {
      var list = A.sessions.filter(function (s) {
        return (!catalog.sport || s.sport === catalog.sport) &&
          (!catalog.level || s.level === catalog.level) &&
          (!catalog.format || s.format === catalog.format) &&
          (!catalog.audience || s.audience === catalog.audience) &&
          (!catalog.location || s.locationId === catalog.location);
      });
      if (catalog.sort === 'price-asc') list.sort(function (a, b) { return a.price - b.price; });
      else if (catalog.sort === 'price-desc') list.sort(function (a, b) { return b.price - a.price; });
      else if (catalog.sort === 'duration') list.sort(function (a, b) { return b.duration - a.duration; });
      else list.sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });
      return list;
    }

    function renderActive() {
      var wrap = $('#activeFilters');
      if (!wrap) return;
      var labels = {
        sport: function (v) { return SPORT[v] || v; },
        level: function (v) { return 'Уровень: ' + v; },
        format: function (v) { return v; },
        audience: function (v) { return v; },
        location: function (v) {
          var l = getLocation(v);
          return l ? l.name : v;
        }
      };
      var html = '';
      Object.keys(labels).forEach(function (key) {
        if (!catalog[key]) return;
        html += '<span class="active-filter">' + esc(labels[key](catalog[key])) +
          '<button type="button" data-remove-filter="' + key + '" aria-label="Убрать фильтр">' + icon('close') + '</button></span>';
      });
      wrap.innerHTML = html;
    }

    function render() {
      var list = results();
      var count = $('#catalogCount');
      var empty = $('#catalogEmpty');
      if (count) count.innerHTML = '<b>' + list.length + '</b> ' + plural(list.length, 'тренировка', 'тренировки', 'тренировок');
      grid.innerHTML = list.map(sessionCard).join('');
      if (empty) empty.classList.toggle('is-visible', list.length === 0);
      renderActive();
      grid.classList.remove('is-fresh');
      void grid.offsetWidth;
      grid.classList.add('is-fresh');
    }

    grid.addEventListener('click', function (e) {
      var b = e.target.closest('[data-book]');
      if (b) openBooking(b.getAttribute('data-book'));
    });

    $('#catalogFilters').addEventListener('click', function (e) {
      var reset = e.target.closest('[data-reset-filters]');
      if (reset) {
        catalog = { sport: '', level: '', format: '', audience: '', location: '', sort: catalog.sort };
        $$('[data-filter]').forEach(function (btn) {
          if (btn.tagName === 'SELECT') { btn.value = ''; return; }
          btn.classList.toggle('is-active', btn.getAttribute('data-value') === '');
        });
        if (locSelect) locSelect.value = '';
        render();
        return;
      }
      var chip = e.target.closest('[data-filter]');
      if (!chip || chip.tagName === 'SELECT') return;
      catalog[chip.getAttribute('data-filter')] = chip.getAttribute('data-value') || '';
      $$('[data-filter="' + chip.getAttribute('data-filter') + '"]').forEach(function (btn) {
        if (btn.tagName !== 'SELECT') btn.classList.toggle('is-active', btn === chip);
      });
      render();
    });
    if (locSelect) {
      locSelect.addEventListener('change', function () {
        catalog.location = locSelect.value;
        render();
      });
    }
    var activeWrap = $('#activeFilters');
    if (activeWrap) {
      activeWrap.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-remove-filter]');
        if (!btn) return;
        var key = btn.getAttribute('data-remove-filter');
        catalog[key] = '';
        $$('[data-filter="' + key + '"]').forEach(function (b) {
          if (b.tagName === 'SELECT') b.value = '';
          else b.classList.toggle('is-active', b.getAttribute('data-value') === '');
        });
        if (key === 'location' && locSelect) locSelect.value = '';
        render();
      });
    }
    var sort = $('#catalogSort');
    if (sort) {
      sort.addEventListener('change', function () {
        catalog.sort = sort.value;
        render();
      });
    }
    var toggle = $('#filterToggle');
    var filters = $('#catalogFilters');
    var backdrop = $('#filtersBackdrop');
    function setFilters(open) {
      if (!filters || !backdrop) return;
      filters.classList.toggle('is-open', open);
      backdrop.classList.toggle('is-open', open);
      doc.body.classList.toggle('no-scroll', open);
    }
    if (toggle) toggle.addEventListener('click', function () { setFilters(true); });
    var closeBtn = $('#filtersClose');
    if (closeBtn) closeBtn.addEventListener('click', function () { setFilters(false); });
    var applyBtn = $('#applyFilters');
    if (applyBtn) applyBtn.addEventListener('click', function () { setFilters(false); });
    if (backdrop) backdrop.addEventListener('click', function () { setFilters(false); });

    render();
  }

  function plural(n, one, few, many) {
    var mod10 = n % 10;
    var mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
    return many;
  }

  /* ------------------------------------------------------------------
     Locations page
     ------------------------------------------------------------------ */
  function locationCard(l) {
    return '' +
      '<article class="loc-card">' +
        '<div class="loc-card__media">' +
          '<img src="' + esc(l.image) + '" alt="' + esc(l.name) + '" loading="lazy">' +
          '<span class="loc-card__price">' + esc(l.price) + '</span>' +
          '<span class="loc-card__badge">' + esc(l.badge) + '</span>' +
        '</div>' +
        '<div class="loc-card__body">' +
          '<h3>' + esc(l.name) + '</h3>' +
          '<p class="loc-card__address">' + esc(l.address) + '</p>' +
          '<span class="loc-card__metro">' + icon('pin') + esc(l.metro) + '</span>' +
          '<div class="loc-card__features">' + l.features.map(function (f) { return '<span>' + esc(f) + '</span>'; }).join('') + '</div>' +
          '<div class="loc-card__actions">' +
            '<a class="text-link" href="training.html?location=' + encodeURIComponent(l.id) + '">Тренировки на корте ' + icon('arrow') + '</a>' +
            '<button class="btn btn--primary" type="button" data-book="' + firstSessionAt(l) + '">Записаться</button>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function firstSessionAt(l) {
    var s = A.sessions.filter(function (x) { return x.locationId === l.id; })[0] ||
      A.sessions.filter(function (x) { return x.sport === l.sport; })[0];
    return s ? s.id : 'tennis-first';
  }

  function initLocationsPage() {
    var tennis = $('#tennisLocations');
    var padel = $('#padelLocations');
    if (tennis) tennis.innerHTML = A.locations.filter(function (l) { return l.sport === 'tennis'; }).map(locationCard).join('');
    if (padel) padel.innerHTML = A.locations.filter(function (l) { return l.sport === 'padel'; }).map(locationCard).join('');
    var extra = $('#extraLocations');
    if (extra) {
      extra.innerHTML = A.extraLocations.map(function (l) {
        return '<div class="extra-item"><div><b>' + esc(l.name) + '</b><br>' + esc(l.address) + '</div><span>' + esc(l.metro) + '</span></div>';
      }).join('');
    }
    var links = $$('.locations-anchor a');
    if (links.length && 'IntersectionObserver' in window) {
      var map = {};
      links.forEach(function (a) {
        var id = (a.getAttribute('href') || '').replace('#', '');
        map[id] = a;
      });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (a) { a.classList.remove('is-active'); });
          var active = map[entry.target.id];
          if (active) active.classList.add('is-active');
        });
      }, { rootMargin: '-40% 0px -55% 0px' });
      $$('.locations-section').forEach(function (sec) { io.observe(sec); });
    }
  }

  /* ------------------------------------------------------------------
     Global actions
     ------------------------------------------------------------------ */
  function initGlobalActions() {
    doc.addEventListener('click', function (e) {
      var privacy = e.target.closest('a[href="#privacy"]');
      if (privacy) {
        e.preventDefault();
        e.stopPropagation();
        openPrivacy();
        return;
      }
      var booking = e.target.closest('[data-open-booking]');
      if (booking) {
        e.preventDefault();
        openBooking(booking.getAttribute('data-open-booking') || 'tennis-first');
        return;
      }
      var bookings = e.target.closest('[data-open-bookings]');
      if (bookings) {
        e.preventDefault();
        openBookings();
        return;
      }
      var book = e.target.closest('[data-book]');
      if (book) {
        e.preventDefault();
        openBooking(book.getAttribute('data-book'));
        return;
      }
      var coach = e.target.closest('[data-coach]');
      if (coach) {
        e.preventDefault();
        openCoach(coach.getAttribute('data-coach'));
      }
    });
    bindPhoneMask(doc);
    updateBookingCount();
    $$('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
  }

  /* ------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------ */
  function boot() {
    initLoader();
    initHeader();
    initReveal();
    initCounters();
    initParallax();
    initAccordion();
    initPageTransition();
    initFinder();
    initTabs();
    renderFeatured();
    renderHomeLocations();
    initCatalog();
    initLocationsPage();
    initContactForm();
    initGlobalActions();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
