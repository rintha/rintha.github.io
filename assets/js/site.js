/* Rintha P. portfolio — shared behaviour (no dependencies) */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement, body = doc.body;
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------
     Staged media (Baby & Toddler)
     Client artwork is published only after permission is confirmed.
     Until then, the public path does not exist and each slot shows its
     typographic fallback. For a local review, serve the parent folder
     and add ?preview=staging — images then load from the private
     staging directory, which sits outside the repository.
     ------------------------------------------------------------ */
  var siteRoot = body.getAttribute('data-root') || './';
  var isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  var params = new URLSearchParams(location.search);
  if (isLocal && params.get('preview') === 'staging') { sessionStorage.setItem('preview', 'staging'); }
  if (params.get('preview') === 'off') { sessionStorage.removeItem('preview'); }
  var stagingPreview = isLocal && sessionStorage.getItem('preview') === 'staging';
  var STAGING_BASE = siteRoot + '../_private-staging/baby-toddler/web/';

  function markMissing(img) {
    var holder = img.closest('.media-staged');
    if (holder) { holder.classList.add('is-missing'); holder.setAttribute('data-missing', ''); }
  }
  $$('img[data-staged]').forEach(function (img) {
    img.addEventListener('error', function () { markMissing(img); });
    if (stagingPreview) {
      var src = STAGING_BASE + img.getAttribute('data-staged');
      img.src = src;
      var link = img.closest('a[href]');
      if (link && link.hasAttribute('data-lightbox')) { link.href = src; }
    } else if (img.complete && img.naturalWidth === 0) {
      markMissing(img);
    }
  });
  if (stagingPreview) {
    var banner = doc.createElement('div');
    banner.className = 'preview-banner';
    banner.setAttribute('role', 'status');
    banner.innerHTML = '<strong>Local staging preview.</strong> Unapproved client artwork is shown from the private staging folder and is not part of the public site. <a href="?preview=off" style="color:inherit">Exit preview</a>';
    body.insertBefore(banner, body.firstChild);
  }

  /* ---------------- header ---------------- */
  var header = doc.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------------- mobile navigation ---------------- */
  var toggle = doc.querySelector('.menu-toggle');
  var nav = doc.getElementById('primary-nav');
  function setMenu(open) {
    if (!toggle || !nav) { return; }
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.menu-label').textContent = open ? 'Close' : 'Menu';
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 860) { setMenu(false); } });
  }

  /* ---------------- active navigation (scroll spy on the home page) ---------------- */
  var spyLinks = $$('#primary-nav a[data-spy]');
  if (spyLinks.length && 'IntersectionObserver' in window) {
    var byId = {};
    spyLinks.forEach(function (a) { byId[a.getAttribute('data-spy')] = a; });
    var setActive = function (id) {
      spyLinks.forEach(function (a) {
        if (a.getAttribute('data-spy') === id) { a.setAttribute('aria-current', 'location'); }
        else { a.removeAttribute('aria-current'); }
      });
    };
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting && byId[en.target.id]) { setActive(en.target.id); } });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(byId).forEach(function (id) { var s = doc.getElementById(id); if (s) { spy.observe(s); } });
    var top = doc.getElementById('top');
    if (top) {
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { setActive(null); }
      }, { rootMargin: '0px 0px -60% 0px' }).observe(top);
    }
  }

  /* ---------------- reveal on scroll ---------------- */
  var reveals = $$('.reveal');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------------- work filters ---------------- */
  var filterBar = doc.querySelector('[data-filters]');
  if (filterBar) {
    var scope = doc.getElementById(filterBar.getAttribute('data-filters'));
    var items = $$('[data-cat]', scope);
    var buttons = $$('.filter', filterBar);
    var status = doc.getElementById('filter-status');
    var empty = doc.getElementById('filter-empty');
    var archiveHead = doc.getElementById('archive-head');
    var archive = doc.getElementById('archive');
    var cats = function (el) { return el.getAttribute('data-cat').split(/\s+/); };

    buttons.forEach(function (btn) {
      var f = btn.getAttribute('data-filter');
      var n = f === 'all' ? items.length : items.filter(function (el) { return cats(el).indexOf(f) !== -1; }).length;
      var c = doc.createElement('span'); c.className = 'count'; c.textContent = n; c.setAttribute('aria-hidden', 'true');
      btn.appendChild(c);
      btn.setAttribute('aria-label', btn.firstChild.textContent.trim() + ', ' + n + (n === 1 ? ' project' : ' projects'));
      if (n === 0) { btn.hidden = true; } /* categories without published work stay hidden */
    });

    var apply = function (f, label) {
      var shown = 0;
      items.forEach(function (el) {
        var show = f === 'all' || cats(el).indexOf(f) !== -1;
        el.hidden = !show; if (show) { shown++; }
      });
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === f)); });
      if (archive && archiveHead) {
        var archiveShown = $$('[data-cat]', archive).some(function (el) { return !el.hidden; });
        archiveHead.hidden = !archiveShown;
      }
      if (empty) { empty.hidden = shown !== 0; }
      if (status) { status.textContent = f === 'all' ? 'Showing all ' + shown + ' projects' : 'Showing ' + shown + ' ' + label + (shown === 1 ? ' project' : ' projects'); }
    };
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () { apply(btn.getAttribute('data-filter'), btn.firstChild.textContent.trim()); });
    });
  }

  /* ---------------- lightbox ---------------- */
  var lb = doc.getElementById('lightbox');
  if (lb && typeof lb.showModal === 'function') {
    var lbImg = lb.querySelector('.lb-stage img');
    var lbStage = lb.querySelector('.lb-stage');
    var lbCap = lb.querySelector('.lb-cap');
    var lbCount = lb.querySelector('.lb-count');
    var lbPrev = lb.querySelector('.lb-prev');
    var lbNext = lb.querySelector('.lb-next');
    var group = [], index = 0, opener = null;

    var usable = function (a) { var h = a.closest('.media-staged'); return !(h && h.classList.contains('is-missing')); };
    var show = function (i) {
      index = (i + group.length) % group.length;
      var a = group[index];
      var thumb = a.querySelector('img');
      lbImg.classList.remove('is-tall');
      lbStage.classList.remove('is-scroll');
      lbImg.onload = function () {
        if (lbImg.naturalHeight / lbImg.naturalWidth > 2) { lbImg.classList.add('is-tall'); lbStage.classList.add('is-scroll'); lbStage.scrollTop = 0; }
      };
      lbImg.src = a.getAttribute('href');
      lbImg.alt = thumb ? thumb.alt : '';
      lbCap.textContent = a.getAttribute('data-caption') || (thumb ? thumb.alt : '');
      lbCount.textContent = group.length > 1 ? (index + 1) + ' / ' + group.length : '';
      lbPrev.hidden = lbNext.hidden = group.length < 2;
    };
    $$('a[data-lightbox]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (!usable(a)) { e.preventDefault(); return; }
        e.preventDefault();
        var container = a.closest('[data-gallery]') || doc.body;
        group = $$('a[data-lightbox]', container).filter(function (x) { return usable(x) && !x.closest('[hidden]'); });
        opener = a;
        show(group.indexOf(a));
        lb.showModal();
        body.style.overflow = 'hidden';
        lb.querySelector('.lb-close').focus();
      });
    });
    lbPrev.addEventListener('click', function () { show(index - 1); });
    lbNext.addEventListener('click', function () { show(index + 1); });
    lb.querySelector('.lb-close').addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lbStage || e.target === lb) { lb.close(); } });
    lb.addEventListener('keydown', function (e) {
      if (group.length < 2) { return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    });
    lb.addEventListener('close', function () {
      body.style.overflow = '';
      lbImg.removeAttribute('src');
      if (opener) { opener.focus(); }
    });
  }

  /* ---------------- year ---------------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
