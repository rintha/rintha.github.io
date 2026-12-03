/* Renders a concept case study from window.CONCEPTS.
   Unpublished entries render only on localhost with ?draft=1. */
(function () {
  'use strict';
  var root = document.getElementById('concept-root');
  if (!root || !window.CONCEPTS) { return; }
  var params = new URLSearchParams(location.search);
  var id = params.get('id');
  var isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  var c = window.CONCEPTS.filter(function (x) { return x.id === id; })[0];
  if (!c || !(c.published || (isLocal && params.get('draft') === '1'))) { return; }

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text != null) { n.textContent = text; }
    return n;
  }
  document.title = c.title + ' — Concept | Rintha P';
  root.textContent = '';

  var hero = el('header', { 'class': 'wrap grid cs-hero' });
  var crumb = el('nav', { 'class': 'breadcrumb', 'aria-label': 'Breadcrumb' });
  crumb.innerHTML = '<ol><li><a href="../../">Home</a></li><li><a href="../../#work">Work</a></li><li aria-current="page"></li></ol>';
  crumb.querySelector('[aria-current]').textContent = c.title;
  hero.appendChild(crumb);
  hero.appendChild(el('p', { 'class': 'eyebrow accent' }, c.category));
  hero.appendChild(el('h1', {}, c.title));
  if (c.subtitle) { hero.appendChild(el('p', { 'class': 'subtitle' }, c.subtitle)); }
  var flag = el('p', { 'class': 'concept-flag' });
  flag.textContent = c.label + '.' + (c.inspiredBy ? ' Unofficial: not commissioned or endorsed by ' + c.inspiredBy + '.' : '') + (c.sampleData ? ' ' + c.sampleData : '');
  hero.appendChild(flag);
  if (!c.published) { hero.appendChild(el('p', { 'class': 'concept-flag' }, 'Draft preview: not published.')); }
  root.appendChild(hero);

  if (c.summary) {
    var s = el('section', { 'class': 'wrap grid cs-section' });
    s.innerHTML = '<div class="cs-label"><span class="no">01</span><h2>Overview</h2></div><div class="cs-text"><p class="lede"></p></div>';
    s.querySelector('.lede').textContent = c.summary;
    root.appendChild(s);
  }

  var a = el('section', { 'class': 'wrap grid cs-section' });
  a.innerHTML = '<div class="cs-label"><span class="no">02</span><h2>Deliverables</h2></div><div class="cs-text"><ul role="list"></ul></div>';
  var ul = a.querySelector('ul');
  c.plannedAssets.forEach(function (t) { ul.appendChild(el('li', {}, t)); });
  root.appendChild(a);

  if (c.gallery && c.gallery.length) {
    var g = el('section', { 'class': 'wrap cs-section' });
    var list = el('ul', { 'class': 'cs-gallery', role: 'list', 'data-gallery': '' });
    c.gallery.forEach(function (img) {
      var li = el('li', { 'class': img.w > img.h ? 'w12' : 'w6' });
      var fig = el('figure', { 'class': 'cs-figure' });
      var link = el('a', { 'class': 'zoom', href: img.src, 'data-lightbox': '', 'data-caption': img.caption || '' });
      link.appendChild(el('img', { src: img.src, width: img.w, height: img.h, alt: img.alt || '', loading: 'lazy' }));
      fig.appendChild(link);
      if (img.caption) { fig.appendChild(el('figcaption', {}, img.caption)); }
      li.appendChild(fig); list.appendChild(li);
    });
    g.appendChild(list); root.appendChild(g);
  }
})();
