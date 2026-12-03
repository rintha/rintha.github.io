/* ================================================================
   Self-initiated concept projects — data entries
   ----------------------------------------------------------------
   All entries are UNPUBLISHED (published: false) until the finished
   assets exist. Nothing here is shown on the public site while
   unpublished. To preview a draft locally, open:
     http://localhost:8000/work/concept/?id=<id>&draft=1
   Publishing checklist for an entry:
     1. Add final images to assets/work/concepts/<id>/ and list them in `gallery`.
     2. Use only fictional or clearly labelled sample data (no real employees,
        no real metrics, no client logos).
     3. Keep `label` as "Self-initiated concept project".
     4. If the piece is inspired by a real organisation, set `inspiredBy`;
        the page then states it is unofficial and not commissioned or endorsed.
     5. Set published: true.
   ================================================================ */
window.CONCEPTS = [
  {
    id: 'people-behind-science',
    published: false,
    title: 'People Behind Science',
    subtitle: 'An employee engagement and recognition campaign',
    category: 'Employee Engagement / Internal Communications',
    cats: ['corporate', 'campaign'],
    label: 'Self-initiated concept project',
    inspiredBy: null,            /* e.g. 'Bristol Myers Squibb' — triggers the unofficial notice */
    sampleData: 'All names, roles and figures are fictional samples.',
    summary: '',                 /* write once assets are complete */
    plannedAssets: [
      'Outlook email announcement',
      'Internal newsletter',
      'Digital signage screens',
      'Recognition campaign creative',
      'Event agenda',
      'Motion graphic'
    ],
    cover: null,                 /* { src: '../../assets/work/concepts/people-behind-science/cover.webp', w: 1600, h: 900, alt: '' } */
    gallery: []                  /* [{ src, w, h, alt, caption }] */
  },
  {
    id: 'leadership-town-hall',
    published: false,
    title: 'Leadership Town Hall',
    subtitle: 'A corporate presentation system',
    category: 'Corporate Presentation Design',
    cats: ['presentation', 'corporate'],
    label: 'Self-initiated concept project',
    inspiredBy: null,
    sampleData: 'All names, charts and figures are fictional samples.',
    summary: '',
    plannedAssets: [
      'Editable PowerPoint deck',
      'Slide Master and layouts',
      'Leadership message slides',
      'Charts',
      'Roadmap',
      'Employee engagement information'
    ],
    cover: null,
    gallery: []
  },
  {
    id: 'employee-engagement-report',
    published: false,
    title: 'Employee Engagement Report',
    subtitle: 'Information design for a leadership audience',
    category: 'Information Design / Data Visualization',
    cats: ['corporate'],
    label: 'Self-initiated concept project',
    inspiredBy: null,
    sampleData: 'All data is fictional sample data.',
    summary: '',
    plannedAssets: [
      'Excel charts',
      'Word report',
      'Infographic',
      'Leadership summary'
    ],
    cover: null,
    gallery: []
  }
];

/* Add published concepts to the home page work grid (before filters initialise). */
(function () {
  var grid = document.querySelector('#work-scope .work-grid');
  if (!grid || !window.CONCEPTS) { return; }
  window.CONCEPTS.filter(function (c) { return c.published && c.cover; }).forEach(function (c) {
    var li = document.createElement('li');
    li.className = 'work-card span-6';
    li.setAttribute('data-cat', c.cats.join(' '));
    var href = 'work/concept/?id=' + encodeURIComponent(c.id);
    var a = document.createElement('a'); a.className = 'card-media'; a.href = href; a.setAttribute('aria-label', c.title + ': view concept');
    var img = document.createElement('img'); img.src = c.cover.src.replace('../../', ''); img.width = c.cover.w; img.height = c.cover.h; img.alt = c.cover.alt || ''; img.loading = 'lazy';
    a.appendChild(img);
    var body = document.createElement('div'); body.className = 'card-body';
    var inner = document.createElement('div');
    var h3 = document.createElement('h3'); var link = document.createElement('a'); link.href = href; link.textContent = c.title; h3.appendChild(link);
    var p = document.createElement('p'); p.textContent = c.label + (c.inspiredBy ? ' · Unofficial, not commissioned or endorsed by ' + c.inspiredBy : '');
    inner.appendChild(h3); inner.appendChild(p);
    var kind = document.createElement('span'); kind.className = 'card-kind'; kind.textContent = 'Concept';
    body.appendChild(inner); body.appendChild(kind);
    li.appendChild(a); li.appendChild(body);
    grid.appendChild(li);
  });
})();
