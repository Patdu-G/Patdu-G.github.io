/* ═══════════════════════════════════════════════════════════
   Patrio Gabriel Patdu — Portfolio · Issue Nº 04
   Vanilla JS, no build step. The hero pin-tumbler lock (Three.js) lives in
   hero-lock.js and is only imported lazily (see "HERO" near the bottom).
   ═══════════════════════════════════════════════════════════ */

const reduceMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointerMQ = window.matchMedia('(hover: hover) and (pointer: fine)');
const mobileMQ = window.matchMedia('(max-width: 767.98px)');
const prefersReduced = () => reduceMotionMQ.matches;

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const pad2 = (n) => String(n).padStart(2, '0');
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ── NAVBAR ────────────────────────────────────────────── */
const navbar = $('#navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

// Close the mobile menu after choosing a section
$$('#mobile-menu a').forEach((a) => a.addEventListener('click', () => {
  const menu = $('#mobile-menu');
  if (window.bootstrap && menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
}));

/* ── SCROLL REVEAL ─────────────────────────────────────── */
const revealIO = new IntersectionObserver((entries) => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) {
      setTimeout(() => e.target.classList.add('visible'), i * 80);
      revealIO.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });
$$('.reveal').forEach((el) => revealIO.observe(el));

/* ── SKILLS: filter ───────────────────────────── */
(function skills() {
  const grid = $('#skills-grid');
  if (!grid) return;
  $$('.skill-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('.skill-filter-btn').forEach((b) => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      const filter = btn.dataset.filter;
      $$('.skill-card', grid).forEach((card, i) => {
        const match = filter === 'all' || card.dataset.cat === filter;
        card.classList.toggle('hidden', !match);
        if (match && !prefersReduced()) {
          card.style.animationDelay = (i * 30) + 'ms';
          card.classList.remove('animate-in');
          void card.offsetWidth;
          card.classList.add('animate-in');
        }
      });
    });
  });
})();

/* ── CONTACT FORM (composes an email, nothing is stored) ── */
(function contactForm() {
  const form = $('#contact-form');
  if (!form) return;
  const note = $('#form-note');
  const emailErr = $('#cf-email-err');
  const msgErr = $('#cf-message-err');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const subject = form.subject.value.trim();
    const message = form.message.value.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    form.name.setAttribute('aria-invalid', String(!name));
    form.email.setAttribute('aria-invalid', String(!emailOk));
    form.message.setAttribute('aria-invalid', String(!message));
    emailErr.textContent = emailOk ? '' : (email ? 'That email address looks incomplete.' : 'Add your email so I can write back.');
    msgErr.textContent = message ? '' : 'Write a few words first.';

    if (!name || !emailOk || !message) {
      note.textContent = 'Please fill in your name, email and message.';
      const firstBad = [form.name, form.email, form.message].find((f) => f.getAttribute('aria-invalid') === 'true');
      if (firstBad) firstBad.focus();
      return;
    }
    const body = `Dear Gab,\n\n${message}\n\nYours truly,\n${name}\n${email}`;
    const href = 'mailto:patriogabrielpatdu@gmail.com'
      + '?subject=' + encodeURIComponent(subject || `Letter from ${name}`)
      + '&body=' + encodeURIComponent(body);
    note.textContent = 'Your email app should open with the letter ready. If it doesn\'t, write to patriogabrielpatdu@gmail.com.';
    window.location.href = href;
  });
})();

/* ── PHOTO CARD DECK ───────────────────────────────────── */
(function photoDeck() {
  const btn = $('#photo-card');
  if (!btn) return;
  const photos = ['static/img.webp', 'static/img2.webp', 'static/img3.webp'];
  const inner = $('#flip-inner');
  const front = $('#photo-front');
  const back = $('#photo-back');
  const counter = $('#photo-counter');
  let current = 0;
  let busy = false;

  btn.addEventListener('click', () => {
    if (busy) return;
    const next = (current + 1) % photos.length;
    const done = () => {
      current = next;
      counter.textContent = `${current + 1} / ${photos.length}`;
      btn.setAttribute('aria-label', `Show next photo (${current + 1} of ${photos.length})`);
    };
    if (prefersReduced()) { front.src = photos[next]; done(); return; }
    busy = true;
    back.src = photos[next];
    inner.classList.add('flipping');
    setTimeout(() => {
      front.src = photos[next];
      inner.style.transition = 'none';
      inner.classList.remove('flipping');
      back.src = photos[(next + 1) % photos.length];
      setTimeout(() => { inner.style.transition = ''; busy = false; }, 50);
      done();
    }, 620);
  });
})();

/* ═══════════════════════════════════════════════════════════
   PROJECTS — data
   ═══════════════════════════════════════════════════════════ */
const BADGES = {
  featured: { cls: 'badge-featured', label: '★ Featured' },
  new:      { cls: 'badge-new',      label: 'New' },
  updated:  { cls: 'badge-updated',  label: 'Updated' },
  progress: { cls: 'badge-progress', label: 'In progress' },
};

/* Strongest work first. `early: true` = school activities, kept last: they sit under
   "Early work" and stay out of the ring. `skills` feeds the filter; `study` is the case study. */
const projects = [
  {
    title: 'Phish Classifier',
    slug: 'phish-classifier',
    badge: 'progress',
    tagline: 'Catching link-text lies in .eml',
    desc: 'A Python tool that reads a raw .eml email, flags links whose visible text does not match the real URL, and spots urgency wording and spoofed senders. A trained model decides if it is phishing, and a locally run LLM explains why in plain language.',
    features: ['Parses raw .eml files', 'Flags link text / URL mismatches', 'Spots urgency wording and spoofed senders', 'Phishing verdict with a confidence score', 'Plain-language explanation from a locally run LLM'],
    tags: ['Python', 'Local LLMs', 'Security'],
    coverTags: 'Python · Local LLMs · Security',
    img: 'static/phish-classifier.webp',
    fig: 'A suspicious .eml, flagged: text/URL mismatch, urgency, spoofed sender.',
    repo: 'https://github.com/Patdu-G/Email-Phishing-Classifier-with-AI-Integration',
    skills: ['Security', 'Python'],
    study: {
      problem: 'Phishing works because the lie is hard to see: a link that reads paypal.com and goes somewhere else, or a sender name that does not match the address.',
      built: 'A Python tool that turns an email into 11 signals, from failed sender checks to look-alike domains. A logistic regression model, trained on 444 emails, makes the call. A local LLM then explains it, using only the evidence the model saw. On 112 emails it had never seen, it got 107 right and missed 1 of the 40 phishing emails.',
      learned: 'The mistakes taught me more than the accuracy score. Going through them one by one showed that scaling rare yes/no signals made them count far too much, and that the three sender checks (SPF, DKIM and DMARC) mostly repeat each other, so they became one score.',
    },
    featured: true,
  },
  {
    title: 'Life Companion',
    slug: 'life-companion',
    featured: true,
    badge: 'updated',
    tagline: 'Your day, drawn as a road',
    desc: 'A private planner I made for my family: tasks, calendar, school, journal, goals, money and shared home lists in one app. Today is drawn as a winding road, with the sun at the current time. It installs on phones and computers, works without internet, and keeps each person\'s devices in sync.',
    features: ['The whole day as a road, with plans, tasks and bills in order', 'Shared chores, groceries and household bills for the family', 'Private spending, limits, savings and bills', 'Reminders that arrive even when the app is closed', 'Works offline and syncs when back online', 'A colorful and a quiet theme, each in light and dark'],
    tags: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Figma'],
    coverTags: 'React · TypeScript · Supabase',
    img: 'static/life-companion.webp',
    phone: 'static/life-companion-mobile.webp',
    fig: 'Today as a road on desktop, the month as hills of mood on a phone. All entries shown are made up.',
    repo: 'https://github.com/Patdu-G/life-companion',
    skills: ['Security', 'React'],
    study: {
      problem: 'My family needed one place for the day that is simple enough for people who are not into tech, still works with no signal, and keeps a journal private.',
      built: 'An app that saves every entry on the device first, then syncs it. Database rules let each account reach only its own rows, and family members share only what is in Home. Tests try to get around those rules, and run the sync between simulated devices against a real local Postgres database.',
      learned: 'Syncing is mostly about disagreements. “Newest wins” is fine for a task, but in a journal it would throw away someone’s writing. So when the same day is written on two devices, the app keeps both.',
    },
  },
  {
    title: 'Cofftail',
    slug: 'cofftail',
    featured: true,
    badge: 'new',
    tagline: 'A café site with a day/night switch',
    desc: 'Website for a real café in Tanauan, Batangas: a Day/Night theme switch, live open/closed status, the full menu with live search and filters, loyalty sign-up, and booking inquiries sent straight to WhatsApp.',
    modalDesc: 'Website for a real café in Tanauan, Batangas. Built so regulars can check if it is open right now, browse the whole menu, and book a table without leaving the page.',
    features: ['Day/Night theme switch', 'Live open/closed status', 'Full menu with live search and filters', 'Loyalty sign-up', 'Booking inquiry via WhatsApp'],
    tags: ['HTML', 'Bootstrap 5', 'JavaScript', 'Figma'],
    coverTags: 'HTML · Bootstrap 5 · JS · Figma',
    img: 'static/cofftail.webp',
    phone: 'static/cofftail-mobile.webp',
    fig: 'Day theme on desktop, home on a phone. Night mode flips the palette to espresso.',
    repo: 'https://github.com/Patdu-G/Cofftail',
    skills: ['JavaScript', 'Bootstrap'],
    study: {
      problem: 'People checking a café on their phone want three things: is it open, what is on the menu, and can I book.',
      built: 'A two-page site that answers those first: a live open/closed status, a menu with search and filters, and a booking form that opens WhatsApp with the message already written. Photos and prices are samples until the café supplies its own.',
      learned: '“Open now” is harder than it looks. On Thursdays the café closes past midnight, so the check has to look at yesterday’s hours too, and always in Manila time, wherever the visitor is.',
    },
    live: 'https://patdu-g.github.io/Cofftail/',
  },
  {
    title: 'Petals',
    slug: 'petals',
    badge: 'updated',
    tagline: 'Now on Flask + SQLite',
    desc: 'A niche perfume store for designer and artisan scents, rebuilt from PHP to a Python Flask backend with a SQLite database and a Bootstrap 5 front end.',
    features: ['Rebuilt on Flask with a SQLite database', 'Member sign-up and log-in, with hashed passwords', 'Designer and artisan fragrance catalogue', 'Bootstrap 5 front end'],
    tags: ['Python', 'Flask', 'SQLite', 'Bootstrap 5'],
    coverTags: 'Python · Flask · SQLite · BS5',
    img: 'static/petals.webp',
    fig: 'The members\' sign-up page.',
    repo: 'https://github.com/Patdu-G/Petals',
    skills: ['Security', 'Python', 'Flask', 'Bootstrap'],
    study: {
      problem: 'A shop has to keep accounts, prices and stock right, even when someone tampers with the page.',
      built: 'A Flask rebuild of my PHP perfume shop, with hashed passwords, search by scent note, product pages, a bag and a demo checkout. Products live in SQLite.',
      learned: 'Never trust the browser with the numbers. The price is worked out on the server, and stock is checked twice: when an item goes in the bag, and again when the order is placed.',
    },
  },
  {
    title: 'Vinyl Player',
    slug: 'vinyl-player',
    badge: 'new',
    tagline: 'Spotify, on a record player',
    desc: 'A full-screen record player for a spare monitor or tablet that shows what is playing on Spotify. The record spins, the needle follows the song, and the room light changes with the time of day. Without an account, it plays a silent demo with made-up songs.',
    features: ['Shows the current song and what is up next', 'Needle position follows the song\'s progress', 'Colours taken from the album cover', 'Morning, afternoon, evening and night lighting', 'Spotify log-in with no client secret (PKCE)'],
    tags: ['JavaScript', 'Spotify API', 'Bootstrap 5', 'CSS'],
    coverTags: 'JavaScript · Spotify API · CSS',
    img: 'static/vinyl-player.webp',
    phone: 'static/vinyl-player-mobile.webp',
    fig: 'Morning light on desktop, evening on a phone. The songs and covers are invented.',
    repo: 'https://github.com/Patdu-G/Vinyl-Player',
    skills: ['JavaScript', 'Bootstrap'],
    live: 'https://patdu-g.github.io/Vinyl-Player/',
  },
  {
    title: 'hardstuck.gg',
    slug: 'hardstuck',
    badge: 'new',
    tagline: 'Know who you\'re up against',
    desc: 'Look up a League of Legends enemy before the game loads. Search a name, or start from a role, and see their abilities, cooldowns and counter tips beside the full splash art. Every skin has a 3D model option. All data comes live from Riot\'s Data Dragon, so it follows each patch.',
    features: ['Search that knows nicknames like “mf” and “j4”', 'Filter by role and difficulty, with links you can share', 'Abilities, cooldowns and counter tips on one screen', 'Skins as full splash art or a 3D model (by Khada)', 'Live data from Riot\'s Data Dragon, no API key needed'],
    tags: ['JavaScript', 'REST API', 'Bootstrap 5', 'CSS'],
    coverTags: 'JavaScript · REST API · Bootstrap 5',
    img: 'static/hardstuck.webp',
    phone: 'static/hardstuck-mobile.webp',
    fig: 'The front page on desktop, a champion on a phone. Champion art belongs to Riot Games, which does not endorse this project.',
    repo: 'https://github.com/Patdu-G/hardstuck.gg',
    live: 'https://patdu-g.github.io/hardstuck.gg/',
    skills: ['JavaScript', 'Bootstrap'],
    study: {
      problem: 'Before a match loads, there are only seconds to find out what an enemy champion does. My midterm version could show it, but it was built for browsing, not for speed.',
      built: 'A from-scratch rebuild with search and six role cards up front. Each champion page fits the abilities, counter tips and full splash art on one screen. For champions without tips from Riot, it shows every ability cooldown instead.',
      learned: 'A design can pass every check and still be wrong on a real screen. My first version cropped the art to a strip on a wide window, and its giant champion name was secretly the search box. I reworked both, and now I check at the window size I really use.',
    },
  },
  {
    title: 'Pagloat',
    slug: 'pagloat',
    featured: true,
    badge: 'featured',
    tagline: 'PHP cruise booking website',
    desc: 'A full cruise booking website built in PHP and MySQL on XAMPP. Features a custom dark design system, session-based auth, and dynamic content management.',
    features: ['Cruise listings and booking flow', 'Session-based log-in', 'Custom dark design system', 'Dynamic content from MySQL'],
    tags: ['PHP', 'MySQL', 'Bootstrap', 'XAMPP'],
    coverTags: 'PHP · MySQL · Bootstrap · XAMPP',
    img: 'static/paglaot.webp',
    skills: ['PHP', 'Bootstrap'],
  },
  {
    title: 'survAIval',
    slug: 'survaival',
    featured: true,
    badge: 'featured',
    tagline: 'All-around barangay website',
    desc: 'An all-around barangay website where you can find announcements, report incidents, and a general tool for your barangay community.',
    features: ['Barangay announcements', 'Incident reporting', 'Community tools in one place'],
    tags: ['Web App', 'Community', 'Announcements', 'Incident Reports'],
    coverTags: 'Web App · Community',
    img: 'static/survive.webp',
    skills: [],
  },
  {
    title: 'War on Drugs',
    slug: 'war-on-drugs',
    tagline: '2D shooter, political commentary',
    desc: 'A 2D shooter game built in Python as a political commentary piece. Explores serious social themes through the lens of interactive media.',
    tags: ['Python', 'pygame'],
    coverTags: 'Python · pygame',
    img: 'static/warpics.webp',
    skills: ['Python'],
  },
  {
    title: 'Midterms',
    slug: 'midterms',
    tagline: 'The first hardstuck.gg',
    desc: 'My midterm project, and the first version of hardstuck.gg. Search for a League of Legends champion or browse them by role, then open one for its lore, abilities and skins. It is a single HTML file with its own page routing, and the data comes live from Riot\'s Data Dragon.',
    features: ['Champion search with suggestions and keyboard control', 'Browse by role, ten champions a page', 'Champion pages with lore, abilities and skins', 'Always on the current patch'],
    tags: ['JavaScript', 'REST API', 'Bootstrap 5'],
    coverTags: 'JS · REST API · BS5',
    img: 'static/midterms.webp',
    live: 'https://patdu-g.github.io/Academics/midterms/',
    skills: ['JavaScript', 'Bootstrap'],
    early: true,
  },
  {
    title: 'Act 02 — POP!UP',
    slug: 'act-02',
    tagline: 'Funko Pop storefront',
    desc: 'A class activity: the front page of POP!UP, a made-up Funko Pop shop. JavaScript classes build all 12 product cards, sorted into Marvel, Jujutsu Kaisen, Halloween and WWE. Hovering a card swaps its product photo. A front-end design only, so the cart and search are for show.',
    features: ['Product cards and sections built from JavaScript classes', 'Second product photo on hover', 'A badge and button colour for each fandom', 'Responsive Bootstrap 5 layout'],
    tags: ['HTML', 'JavaScript', 'Bootstrap 5'],
    coverTags: 'HTML · JS · Bootstrap 5',
    img: 'static/act02.webp',
    live: 'https://patdu-g.github.io/Academics/Act_02/',
    skills: ['JavaScript', 'Bootstrap'],
    early: true,
  },
  {
    title: 'Act 01 — Bento',
    slug: 'act-01',
    tagline: 'Iron Man vs. Dr. Doom, in a grid',
    desc: 'A class activity on bento layouts: one page that sets Iron Man against Dr. Doom. Five tiles of comic art, a portrait and bold titles lock together on a 12-column CSS Grid, with a colour for each side.',
    features: ['12-column CSS Grid with tiles that span rows and columns', 'Red for Iron Man, green for Doom', 'Images cropped to fit every tile'],
    tags: ['HTML', 'CSS Grid', 'Bootstrap 5'],
    coverTags: 'HTML · CSS Grid · BS5',
    img: 'static/act01.webp',
    live: 'https://patdu-g.github.io/Academics/Act_01_Bento/',
    skills: ['Bootstrap'],
    early: true,
  },
];
const TOTAL = projects.length;
const RING_TOTAL = projects.filter((p) => !p.early).length;
const FILTERS = ['Security', 'Python', 'Flask', 'PHP', 'JavaScript', 'React', 'Bootstrap'];

const badgeHTML = (key) => {
  const b = BADGES[key];
  return b ? `<span class="badge-pill ${b.cls}">${esc(b.label)}</span>` : '';
};
const numLabel = (i) => {
  const p = projects[i];
  return `Nº ${pad2(i + 1)}` + (p.featured && p.badge !== 'featured' ? ' · Featured' : '');
};
const coverHTML = (p, i, imgAttrs = 'loading="lazy"') => (
  `<span class="cover-mast"><span class="cover-num">Nº ${pad2(i + 1)}</span>${badgeHTML(p.badge)}</span>` +
  `<img class="cover-img" src="${p.img}" alt="" width="268" height="200" ${imgAttrs} />` +
  `<span class="cover-title">${esc(p.title)}</span>` +
  `<span class="cover-tagline">${esc(p.tagline)}</span>` +
  `<span class="cover-foot"><span class="cover-tags">${esc(p.coverTags)}</span><i class="bi bi-arrow-up-right" aria-hidden="true"></i></span>`
);

/* ── INDEX VIEW ────────────────────────────────────────── */
function buildProjectIndex() {
  const list = $('#project-index');
  if (!list || list.dataset.built === '1') return;
  const preview = $('#index-preview');
  const previewImg = preview ? $('img', preview) : null;

  list.innerHTML = projects.map((p, i) => (
    (p.early && !projects[i - 1].early ? '<li class="index-group" id="index-early"><h3>Early <em>work</em></h3><span>School activities</span></li>' : '') +
    `<li class="${p.early ? 'is-early' : ''}" data-row="${i}">` +
    `<button type="button" class="index-row" data-index="${i}">` +
    `<span class="index-num">${pad2(i + 1)}</span>` +
    `<span class="index-title"><span class="index-title-text">${esc(p.title)}</span>${badgeHTML(p.badge)}</span>` +
    `<span class="index-tags">${esc(p.tags.join(' · '))}</span>` +
    '<span class="index-arrow" aria-hidden="true"><i class="bi bi-arrow-right"></i></span>' +
    '</button></li>'
  )).join('');
  list.dataset.built = '1';

  $$('.index-row', list).forEach((row) => {
    row.addEventListener('click', () => openProject(+row.dataset.index, row));
    if (!preview || !previewImg) return;
    row.addEventListener('mouseenter', () => {
      previewImg.src = projects[row.dataset.index].img;
      preview.classList.add('visible');
    });
    row.addEventListener('mouseleave', () => preview.classList.remove('visible'));
  });
  if (preview) {
    list.addEventListener('mousemove', (e) => {
      preview.style.left = (e.clientX + 170) + 'px';
      preview.style.top = e.clientY + 'px';
    });
  }
}

/* ── VIEW TOGGLE ───────────────────────────────────────── */
const views = { index: '#projects-index-view', ring: '#projects-ring-view' };
function setProjectView(view) {
  Object.entries(views).forEach(([key, sel]) => { $(sel).hidden = key !== view; });
  $$('.view-btn').forEach((b) => {
    const on = b.dataset.view === view;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  if (view === 'index') buildProjectIndex();
  if (view === 'ring') ring.layout();
}
// The ring always shows the full set, so going back to it clears the filter
$$('.view-btn').forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.view === 'ring') setProjectFilter('all', false);
  setProjectView(b.dataset.view);
}));

/* ── FILTER BY SKILL: results show in the Index list ───── */
function setProjectFilter(skill, show = true) {
  $$('#project-filter .skill-filter-btn').forEach((b) => {
    const on = b.dataset.skill === skill;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  if (show && skill !== 'all') setProjectView('index');
  const rows = $$('#project-index [data-row]');
  let shown = 0;
  let early = 0;
  rows.forEach((li) => {
    const p = projects[li.dataset.row];
    const match = skill === 'all' || p.skills.includes(skill);
    li.hidden = !match;
    if (match) { shown++; if (p.early) early++; }
  });
  if (rows.length) $('#index-early').hidden = !early;
  $('#filter-status').textContent = skill === 'all' ? '' : `${shown} ${shown === 1 ? 'project uses' : 'projects use'} ${skill}`;
}
$('#project-filter').innerHTML = ['all', ...FILTERS].map((s) => {
  const n = s === 'all' ? TOTAL : projects.filter((p) => p.skills.includes(s)).length;
  return `<button type="button" class="skill-filter-btn${s === 'all' ? ' active' : ''}" data-skill="${s}" aria-pressed="${s === 'all'}">${s === 'all' ? 'All' : s} <span class="filter-n">${n}</span></button>`;
}).join('');
$$('#project-filter .skill-filter-btn').forEach((b) => b.addEventListener('click', () => setProjectFilter(b.dataset.skill)));

/* ── EARLY WORK: the school activities, under the ring ─── */
$('#early-list').innerHTML = projects.map((p, i) => (p.early ? (
  `<li><a class="early-card" href="#project/${p.slug}">` +
  `<img src="${p.img}" alt="" width="96" height="72" loading="lazy" />` +
  `<span><span class="early-title">${esc(p.title)}</span><span class="early-tagline">${esc(p.tagline)}</span></span></a></li>`
) : '')).join('');

/* ═══════════════════════════════════════════════════════════
   3D RING (CSS 3D transforms) — desktop ring, mobile coverflow
   Spec: Figma "3D interaction specs"
   ═══════════════════════════════════════════════════════════ */
const ring = (function createRing() {
  const stage = $('#ring-stage');
  const ringEl = $('#ring');
  const STEP = 360 / RING_TOTAL;              // degrees per slot
  let pos = 0;                            // continuous position, in slots
  let active = 0;
  let isFlow = mobileMQ.matches;
  const wrap = (d) => ((d % RING_TOTAL) + RING_TOTAL + RING_TOTAL / 2) % RING_TOTAL - RING_TOTAL / 2;   // shortest way round
  const mod = (n) => ((Math.round(n) % RING_TOTAL) + RING_TOTAL) % RING_TOTAL;

  // Build the cards
  const ringProjects = projects.slice(0, RING_TOTAL);
  ringEl.style.setProperty('--step', `${STEP}deg`);
  ringEl.innerHTML = ringProjects.map((p, i) => (
    `<div class="ring-slot" style="--i:${i}">` +
    `<button type="button" class="ring-face ring-card cover-card" data-index="${i}" tabindex="-1" aria-label="${esc(`${p.title}, project ${i + 1} of ${RING_TOTAL}`)}">${coverHTML(p, i, i < 2 || i > RING_TOTAL - 2 ? '' : 'loading="lazy"')}</button>` +
    // Card backs are pure decoration: their text is CSS-generated so it stays out of the accessibility tree.
    `<div class="ring-face ring-back" aria-hidden="true"><span class="ring-back-mono" data-t="pgp.dev_ · Issue Nº 04"></span>` +
    `<span class="ring-back-mid"><span class="ring-back-num" data-t="Nº ${pad2(i + 1)}"></span><span class="ring-back-sub" data-t="turn the ring to read"></span></span>` +
    `<span class="ring-back-mono" data-t="Things I’ve Built"></span></div>` +
    '</div>'
  )).join('');
  const slots = $$('.ring-slot', ringEl);
  const cards = $$('.ring-card', ringEl);

  // Progress + dots
  $('#ring-progress').innerHTML = ringProjects.map(() => '<i></i>').join('');
  $('#ring-dots').innerHTML = ringProjects.map(() => '<i></i>').join('');
  const segs = $$('#ring-progress i');
  const dots = $$('#ring-dots i');

  function render() {
    if (isFlow) {
      const stepPx = cards[0].offsetWidth * 0.62 || 155;
      slots.forEach((slot, i) => {
        const d = wrap(i - pos);
        const ad = Math.abs(d);
        slot.style.transform = `translateX(${d * stepPx}px) translateZ(${-ad * 140}px) rotateY(${-Math.max(-1, Math.min(1, d)) * 38}deg)`;
        slot.style.opacity = ad > 2.2 ? '0' : '1';
        slot.style.visibility = ad > 2.6 ? 'hidden' : '';
        slot.style.zIndex = String(10 - Math.round(ad * 2));
      });
    } else {
      ringEl.style.setProperty('--spin', `${-pos * STEP}deg`);
      slots.forEach((slot) => { slot.style.transform = ''; slot.style.opacity = ''; slot.style.visibility = ''; slot.style.zIndex = ''; });
    }
    cards.forEach((card, i) => {
      const ad = Math.abs(wrap(i - pos));
      card.dataset.depth = ad <= 1 ? '0' : ad <= 2 ? '1' : '2';
    });
  }

  function updatePanel() {
    const p = projects[active];
    $('#ring-num').textContent = numLabel(active);
    $('#ring-badge').innerHTML = badgeHTML(p.badge);
    $('#ring-title').textContent = p.title;
    $('#ring-desc').textContent = p.desc;
    $('#ring-tags').innerHTML = p.tags.map((t) => `<li>${esc(t)}</li>`).join('');
    const repo = $('#ring-repo');
    const link = p.live || p.repo;
    if (link) {
      repo.href = link;
      repo.removeAttribute('aria-disabled');
      repo.classList.remove('is-disabled');
      repo.innerHTML = `${p.live ? 'Live site' : 'GitHub repo'} <i class="bi bi-arrow-up-right" aria-hidden="true"></i>`;
    } else {
      repo.removeAttribute('href');
      repo.setAttribute('aria-disabled', 'true');
      repo.classList.add('is-disabled');
      repo.textContent = p.repoNote || 'No public link yet';
    }
    $('#ring-open').firstChild.textContent = p.study ? 'Read the case study ' : 'View project ';
    $('#ring-current').textContent = pad2(active + 1);
    $('#ring-mobile-count').textContent = `${pad2(active + 1)} / ${RING_TOTAL} · swipe`;
    segs.forEach((s, i) => s.classList.toggle('on', i === active));
    dots.forEach((s, i) => s.classList.toggle('on', i === active));
    cards.forEach((c, i) => {
      const front = i === active;
      c.classList.toggle('is-front', front);
      c.tabIndex = front ? 0 : -1;
      if (!front) resetTilt(c);
    });
  }

  let liveTimer;
  function announce() {
    clearTimeout(liveTimer);
    liveTimer = setTimeout(() => {
      $('#ring-live').textContent = `Project ${active + 1} of ${RING_TOTAL}: ${projects[active].title}`;
    }, 350);
  }

  function setPos(next, { animate = true } = {}) {
    pos = next;
    ringEl.classList.toggle('no-anim', !animate);
    render();
    const a = mod(pos);
    if (a !== active) {
      const focusInRing = ringEl.contains(document.activeElement);
      active = a;
      updatePanel();
      if (focusInRing) cards[active].focus({ preventScroll: true });
    }
  }

  function settle() {
    setPos(Math.round(pos));
    announce();
  }

  function goTo(index) {
    const target = Math.round(pos + wrap(index - pos));
    if (prefersReduced()) {
      stage.classList.remove('is-fading');
      void stage.offsetWidth;
      stage.classList.add('is-fading');
      setPos(target, { animate: false });
    } else {
      setPos(target);
    }
    announce();
  }
  const step = (dir) => goTo(mod(pos) + dir);

  /* Buttons + keys */
  $('#ring-prev').addEventListener('click', () => step(-1));
  $('#ring-next').addEventListener('click', () => step(1));
  $('#ring-open').addEventListener('click', (e) => openProject(active, e.currentTarget));
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    else if (e.key === 'Home') { e.preventDefault(); goTo(0); }
    else if (e.key === 'End') { e.preventDefault(); goTo(RING_TOTAL - 1); }
    else if (e.key === 'Enter' && e.target === stage) { e.preventDefault(); openProject(active, stage); }
  });

  /* Click: side card spins to the front, front card opens the detail */
  let suppressClick = false;
  stage.addEventListener('click', (e) => {
    if (suppressClick) { e.preventDefault(); e.stopPropagation(); suppressClick = false; }
  }, true);
  cards.forEach((card, i) => card.addEventListener('click', () => {
    if (i === active) openProject(i, card);
    else goTo(i);
  }));

  /* Drag (pointer events); 1px = 0.25° on the ring, one card width per slot on mobile */
  let drag = null;
  const pxPerSlot = () => (isFlow ? (cards[0].offsetWidth * 0.62 || 155) : STEP / 0.25);
  stage.addEventListener('pointerdown', (e) => {
    if (prefersReduced() || e.button !== 0) return;
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, pos0: pos, lastX: e.clientX, lastT: performance.now(), v: 0, moving: false };
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0;
    if (!drag.moving) {
      if (Math.abs(dx) < 6) return;
      if (Math.abs(e.clientY - drag.y0) > Math.abs(dx)) { drag = null; return; }   // vertical scroll wins
      drag.moving = true;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add('is-dragging');
      cards.forEach(resetTilt);
    }
    const now = performance.now();
    const dt = Math.max(1, now - drag.lastT);
    drag.v = 0.8 * ((e.clientX - drag.lastX) / dt) + 0.2 * drag.v;
    drag.lastX = e.clientX;
    drag.lastT = now;
    setPos(drag.pos0 - dx / pxPerSlot(), { animate: false });
  });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.moving) {
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 0);
      stage.classList.remove('is-dragging');
      const momentum = -(drag.v * 180) / pxPerSlot();      // px/ms → slots
      setPos(Math.round(pos + Math.max(-1.2, Math.min(1.2, momentum))));
      announce();
    }
    drag = null;
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);

  /* Horizontal wheel / trackpad spins; vertical scroll is never hijacked */
  let wheelTimer;
  let wheelAcc = 0;
  stage.addEventListener('wheel', (e) => {
    const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
    if (!dx) return;
    e.preventDefault();
    if (prefersReduced()) {
      wheelAcc += dx;
      if (Math.abs(wheelAcc) > 60) { step(Math.sign(wheelAcc)); wheelAcc = 0; }
      return;
    }
    setPos(pos + dx / pxPerSlot(), { animate: false });
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(settle, 140);
  }, { passive: false });

  /* Front-card hover tilt with glare (fine pointers only) */
  function resetTilt(card) {
    card.classList.remove('tilting');
    card.style.removeProperty('--tilt');
    card.style.removeProperty('--glare');
  }
  cards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      if (!card.classList.contains('is-front') || drag?.moving || isFlow || prefersReduced() || !finePointerMQ.matches) return;
      const r = card.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      card.classList.add('tilting');
      card.style.setProperty('--tilt', `translateZ(40px) rotateX(${(-ny * 8).toFixed(2)}deg) rotateY(${(nx * 10).toFixed(2)}deg)`);
      card.style.setProperty('--gx', `${((nx + 1) * 50).toFixed(1)}%`);
      card.style.setProperty('--gy', `${((ny + 1) * 50).toFixed(1)}%`);
      card.style.setProperty('--glare', '1');
    });
    card.addEventListener('pointerleave', () => resetTilt(card));
  });

  function layout() {
    isFlow = mobileMQ.matches;
    stage.classList.toggle('is-flow', isFlow);
    setPos(Math.round(pos), { animate: false });
  }
  mobileMQ.addEventListener('change', layout);
  window.addEventListener('resize', () => { if (isFlow) render(); }, { passive: true });

  layout();
  updatePanel();
  $('#ring-live').textContent = '';
  return { layout, goTo, get active() { return active; } };
})();

/* ═══════════════════════════════════════════════════════════
   PROJECT DETAIL MODAL (focus-trapped dialog)
   ═══════════════════════════════════════════════════════════ */
const modal = (function createModal() {
  const overlay = $('#pmodal-overlay');
  const dialog = $('#pmodal');
  let opener = null;
  let locked = false;
  let current = 0;

  function fill(i) {
    const p = projects[i];
    current = i;
    const hasPhone = !!p.phone;
    dialog.classList.toggle('has-phone', hasPhone);
    const img = $('#pmodal-img');
    img.src = p.img;
    img.alt = `${p.title}: screenshot${hasPhone ? ' on desktop' : ''}`;
    const phone = $('#pmodal-phone');
    phone.hidden = !hasPhone;
    if (hasPhone) { phone.src = p.phone; phone.alt = `${p.title} on a phone`; } else { phone.removeAttribute('src'); phone.alt = ''; }
    $('#pmodal-figtext').textContent = p.fig || p.tagline;

    $('#pmodal-num').textContent = p.early ? 'Early work' : numLabel(i);
    $('#pmodal-badge').innerHTML = badgeHTML(p.badge);
    $('#pmodal-title').textContent = p.title;
    $('#pmodal-tagline').textContent = p.tagline;
    $('#pmodal-desc').textContent = p.modalDesc || p.desc;
    $('#pmodal-study').hidden = !p.study;
    $('#pmodal-desc').hidden = !!p.study;
    if (p.study) ['problem', 'built', 'learned'].forEach((k) => { $(`#pmodal-${k}`).textContent = p.study[k]; });
    const feats = p.features || [];
    $('#pmodal-features-wrap').hidden = !feats.length;
    $('#pmodal-features').innerHTML = feats.map((f) => `<li>${esc(f)}</li>`).join('');
    $('#pmodal-tags').innerHTML = p.tags.map((t) => `<li>${esc(t)}</li>`).join('');

    const arrow = ' <i class="bi bi-arrow-up-right" aria-hidden="true"></i>';
    let actions = '';
    if (p.live) actions += `<a class="btn-pill" href="${p.live}" target="_blank" rel="noopener">${p.early ? 'View project' : 'View live site'}${arrow}</a>`;
    if (p.repo) actions += `<a class="btn-pill ${p.live ? 'btn-pill-ghost' : ''}" href="${p.repo}" target="_blank" rel="noopener">${esc(p.repo.replace(/^https?:\/\//, ''))}${arrow}</a>`;
    else if (p.repoNote) actions += `<span class="btn-pill is-disabled" aria-disabled="true">${esc(p.repoNote)}</span>`;
    if (!p.live && !p.repo && !p.repoNote) actions += '<span class="btn-pill is-disabled" aria-disabled="true">Link coming soon</span>';
    actions += '<button type="button" class="btn-pill btn-pill-ghost" id="pmodal-copy"><span aria-live="polite">Copy link</span></button>';
    $('#pmodal-actions').innerHTML = actions;
    $('#pmodal-copy').addEventListener('click', async (e) => {
      const label = e.currentTarget.firstElementChild;
      const link = `${location.origin}${location.pathname}#project/${p.slug}`;
      try { await navigator.clipboard.writeText(link); label.textContent = 'Link copied'; } catch (_) { label.textContent = 'Copy it from the address bar'; }
      setTimeout(() => { label.textContent = 'Copy link'; }, 2500);
    });

    const url = p.live || p.repo;
    const qrWrap = $('#pmodal-qr-wrap');
    const qr = $('#pmodal-qr');
    qrWrap.hidden = !url;
    if (url) {
      qr.src = `static/qr/${p.slug}.svg`;   // one file per project: make a new one if its link changes
      qr.alt = `QR code linking to ${url.replace(/^https?:\/\//, '')}`;
      $('#pmodal-qr-title').textContent = p.live ? 'Scan to try it on your phone' : 'Scan to see the code';
      $('#pmodal-qr-sub').textContent = p.live ? 'Live site' : 'GitHub repo';
    } else {
      qr.removeAttribute('src');
    }
    const next = projects[(i + 1) % TOTAL];
    $('#pmodal-next').innerHTML = `Next: ${esc(next.title)} <i class="bi bi-arrow-right" aria-hidden="true"></i>`;
    $('#pmodal-next').setAttribute('aria-label', `Next project: ${next.title}`);
    dialog.scrollTop = 0;
  }

  function open(i, from) {
    opener = from || document.activeElement;
    fill(i);
    overlay.hidden = false;
    if (!locked) {                    // keep the page still behind the dialog
      locked = true;
      document.body.style.paddingRight = `${window.innerWidth - document.documentElement.clientWidth}px`;
      document.body.style.overflow = 'hidden';
    }
    $('#pmodal-close').focus({ preventScroll: true });
  }
  function close() {
    if (overlay.hidden) return;
    overlay.hidden = true;
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    locked = false;
    // After Back, the browser resets focus and scroll itself; put both back once it is done
    const back = opener && opener !== document.body && document.contains(opener) ? opener : $('#ring-open');
    const y = window.scrollY;
    setTimeout(() => {
      if (!overlay.hidden) return;
      window.scrollTo({ top: y, behavior: 'instant' });
      back.focus({ preventScroll: true });
    }, 0);
  }

  // Closing goes through history, so the button, Esc and the browser's Back all agree
  function dismiss() {
    if (overlay.hidden) return;
    if (history.state && history.state.project) history.back();        // popstate closes it
    else { history.replaceState(null, '', '#projects'); close(); }     // arrived by direct link
  }

  $('#pmodal-close').addEventListener('click', dismiss);
  $('#pmodal-next').addEventListener('click', () => {
    fill((current + 1) % TOTAL);
    history.replaceState(history.state, '', `#project/${projects[current].slug}`); $('#pmodal-close').focus({ preventScroll: true }); });
  overlay.addEventListener('click', (e) => { if (e.target === overlay) dismiss(); });
  document.addEventListener('keydown', (e) => {
    if (overlay.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); dismiss(); return; }
    if (e.key === 'Tab') {
      const focusables = $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', dialog).filter((el) => el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  return { open, close };
})();

/* ── PROJECT LINKS: #project/<slug> opens that project ─── */
const slugIndex = () => {
  const m = /^#project\/([\w-]+)$/.exec(location.hash);
  return m ? projects.findIndex((p) => p.slug === m[1]) : -1;
};
function openProject(i, from) {
  history.pushState({ project: true }, '', `#project/${projects[i].slug}`);
  modal.open(i, from);
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#project/"]');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const i = projects.findIndex((p) => `#project/${p.slug}` === a.getAttribute('href'));
  if (i < 0) return;
  e.preventDefault();
  openProject(i, a);
});
window.addEventListener('popstate', () => {
  const i = slugIndex();
  if (i >= 0) modal.open(i); else modal.close();
});
// Arriving by direct link: show the section behind it, then the project
if (location.hash.startsWith('#project/')) {
  const i = slugIndex();
  $('#projects').scrollIntoView({ behavior: 'instant' });
  if (i >= 0) {
    if (i < RING_TOTAL) ring.goTo(i);
    modal.open(i, i < RING_TOTAL ? $('#ring-open') : $(`.early-card[href="#project/${projects[i].slug}"]`));
  } else history.replaceState(null, '', '#projects');
}

/* ═══════════════════════════════════════════════════════════
   HERO — the pin-tumbler lock story ("how to build, and how to break")
   One progress value (0..1) drives the captions, step buttons, static
   stills and, once loaded, the Three.js scene in hero-lock.js.
   - Pinned mode (≥768px wide, ≥600px tall, motion OK, WebGL): scroll scrubs it.
   - Otherwise: the step buttons (and a tap on the lock) play each stage.
   - Reduced motion / Save-Data / no WebGL: static stills, no pin, no 3D.
   ═══════════════════════════════════════════════════════════ */
(function heroStory() {
  const root = document.documentElement;
  const pin = $('#hero-pin');
  const frame = $('#hero-frame');
  const figure = $('#hero-object');
  const stage = $('#hero-object-stage');
  if (!pin || !frame || !figure || !stage) return;

  const STEPS = [
    { at: 0, num: 'Fig. 01', title: 'Built.', sub: 'A five-pin tumbler lock, assembled.' },
    { at: 0.34, num: 'Fig. 02', title: 'Taken apart.', sub: 'Every part pulled out along its axis.' },
    { at: 0.8, num: 'Fig. 03', title: 'Picked.', sub: 'The key lifts each pin to the shear line.' },
    { at: 1, num: 'Fig. 04', title: 'Bloom.', sub: 'Open, and in flower.' },
  ];
  const stepOf = (p) => (p < 0.17 ? 0 : p < 0.47 ? 1 : p < 0.83 ? 2 : 3);
  const UNLOCK_AT = 0.8;          // the shackle has popped
  const RELOCK_AT = 0.74;         // scrolling back past this locks it again
  const STORY_SPAN = 0.85;        // share of the pin that plays the story; the rest holds the open cover
  const story = { target: 0 };
  const steps = $$('.lock-step');
  const stills = $$('.hero-still', stage);
  const numEl = $('#fig-num');
  const titleEl = $('#fig-title');
  const subEl = $('#fig-sub');
  let current = -1;

  const saveData = !!(navigator.connection && navigator.connection.saveData);
  const hasWebGL = (() => {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch (_) { return false; }
  })();
  const forceStatic = /[?&]static\b/.test(location.search);   // QA: preview the fallback
  const can3D = !prefersReduced() && !saveData && hasWebGL && !forceStatic;
  if (can3D) root.classList.add('story-pin');
  else figure.dataset.mode = 'static';
  const pinMQ = window.matchMedia('(min-width: 768px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)');
  const pinned = () => root.classList.contains('story-pin') && pinMQ.matches;

  // The sticky frame sits under the masthead; measure it (unscrolled height)
  const navH = () => {
    const h = navbar.offsetHeight + (navbar.classList.contains('scrolled') ? 12 : 0);
    root.style.setProperty('--nav-h', h + 'px');
    return h;
  };
  let NAV = navH();

  /* The seal: only the lock shows until it is picked (or skipped); scrolling
     back up through the story locks it again. A deep link starts open and only
     becomes lockable once the cover has been passed ("armed"). */
  const sealed = () => root.classList.contains('is-sealed');
  let armed = sealed() || !location.hash || location.hash === '#hero';
  // Without the pin there is no scroll range, so the page is held and swipes drive the lock
  const syncSeal = () => root.classList.toggle('seal-hold', sealed() && !pinned());
  function caption(i) {
    const locked = i === 0 && sealed();
    numEl.textContent = locked ? 'Locked' : STEPS[i].num;
    titleEl.textContent = locked ? 'This issue is locked.' : STEPS[i].title;
    subEl.textContent = locked ? `${finePointerMQ.matches ? 'Scroll' : 'Swipe up'} to pick it open.` : STEPS[i].sub;
  }
  let glide = null;
  function setSeal(on) {
    if (sealed() === on) return;
    const hadFocus = !on && !!document.activeElement.closest('.seal-bar');
    const a = stage.getBoundingClientRect();
    if (glide) glide.cancel();
    root.classList.toggle('is-sealed', on);
    syncSeal();
    if (current >= 0) caption(current);
    const b = stage.getBoundingClientRect();
    if (can3D && b.height && stage.animate) {   // glide between the centre and its place on the cover
      const dx = a.left + a.width / 2 - (b.left + b.width / 2);
      const dy = a.top + a.height / 2 - (b.top + b.height / 2);
      glide = stage.animate(
        [{ transform: `translate(${dx}px, ${dy}px) scale(${a.height / b.height})` }, { transform: 'none' }],
        { duration: on ? 800 : 1100, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      );
    }
    if (hadFocus) $('#hero-name').focus({ preventScroll: true });
  }
  const unseal = () => setSeal(false);

  function render(p) {
    story.target = p;
    frame.style.setProperty('--story', p.toFixed(3));
    if (p >= UNLOCK_AT) { armed = true; unseal(); }
    else if (p < RELOCK_AT && armed && root.classList.contains('story-pin')) setSeal(true);
    const i = stepOf(p);
    if (i === current) return;
    current = i;
    figure.dataset.stage = String(i);
    caption(i);
    steps.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    stills.forEach((img, k) => img.classList.toggle('is-on', k === i));
  }

  // Pinned: progress from the scroll position inside the pin
  const range = () => (pin.offsetHeight - frame.offsetHeight) * STORY_SPAN;
  function fromScroll() {
    if (!pinned()) return;
    const rg = range();
    if (rg <= 0) return;
    render(clamp01((NAV - pin.getBoundingClientRect().top) / rg));
  }
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; fromScroll(); });
  }, { passive: true });
  window.addEventListener('resize', () => { NAV = navH(); fromScroll(); });
  pinMQ.addEventListener('change', () => { syncSeal(); render(pinned() ? story.target : STEPS[current < 0 ? 0 : current].at); fromScroll(); });

  // Not pinned: tween between stages so the 3D has time to play
  let tween = 0;
  function tweenTo(p, done) {
    cancelAnimationFrame(tween);
    if (figure.dataset.mode !== '3d') { render(p); if (done) done(); return; }
    const from = story.target;
    const dur = 600 + Math.abs(p - from) * 2200;
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      render(from + (p - from) * e);
      if (k < 1) tween = requestAnimationFrame(step);
      else if (done) done();
    };
    tween = requestAnimationFrame(step);
  }

  function goTo(i) {
    if (pinned()) {
      const top = window.scrollY + pin.getBoundingClientRect().top - NAV + STEPS[i].at * range();
      window.scrollTo({ top: Math.round(top) + (i === 0 ? 0 : 2), behavior: 'smooth' });
    } else {
      tweenTo(STEPS[i].at);
    }
  }
  steps.forEach((b) => b.addEventListener('click', () => goTo(+b.dataset.step)));

  const stopTween = () => cancelAnimationFrame(tween);

  // Skip: straight to the open cover
  function openNow() {
    stopTween();
    resetting = false;
    if (pinned()) {
      window.scrollTo({ top: Math.ceil(window.scrollY + pin.getBoundingClientRect().top - NAV + range()) + 2, behavior: 'instant' });
      fromScroll();
    } else {
      unseal();
      render(1);
    }
  }

  /* No pin (phones, short windows): swipes and the wheel drive the lock while
     it is sealed; pulling down at the top of the open cover locks it again. */
  let resetting = false;
  let settle = 0;
  function nudge(d) {
    if (resetting) return;
    const was = sealed();
    stopTween();
    clearTimeout(settle);
    render(clamp01(story.target + d));
    if (was && !sealed()) tweenTo(1);                       // just opened: let the flower finish
    else if (!was && sealed()) {                            // just locked: rewind to the start
      resetting = true;
      tweenTo(0, () => { resetting = false; });
    } else if (!sealed() && story.target < 1) settle = setTimeout(() => tweenTo(1), 450);
  }
  const drives = (d) => can3D && root.classList.contains('story-pin') && !pinned()
    && (sealed() || (d < 0 && window.scrollY <= 0));
  window.addEventListener('wheel', (e) => { if (drives(e.deltaY)) nudge(e.deltaY / 1600); }, { passive: true });
  let touchY = 0;
  frame.addEventListener('touchstart', (e) => { touchY = e.touches[0].clientY; }, { passive: true });
  frame.addEventListener('touchmove', (e) => {
    const y = e.touches[0].clientY;
    const d = touchY - y;
    touchY = y;
    if (drives(d)) nudge(d / (window.innerHeight * (sealed() ? 1.5 : 1)));
  }, { passive: true });
  window.addEventListener('keydown', (e) => {
    if (!sealed()) return;
    if (e.key === 'Escape') openNow();
    else if (!pinned() && (e.key === 'ArrowDown' || e.key === 'PageDown')) nudge(0.08);
    else if (!pinned() && (e.key === 'ArrowUp' || e.key === 'PageUp')) nudge(-0.08);
  });
  $('#seal-skip').addEventListener('click', openNow);
  $('.skip-link').addEventListener('click', () => { if (sealed()) openNow(); });
  // Jumping or tabbing past the cover opens it (when pinned, the scroll does that)
  const passCover = () => { if (sealed() && !pinned()) openNow(); };
  window.addEventListener('hashchange', passCover);
  document.addEventListener('focusin', (e) => { if (!frame.contains(e.target) && !e.target.closest('.skip-link')) passCover(); });

  const next = () => { if (!can3D || figure.dataset.mode === 'static') goTo((current + 1) % STEPS.length); };
  // Static stills: a click on the picture advances too
  stage.addEventListener('click', (e) => { if (figure.dataset.mode !== '3d' && e.target.closest('.hero-still')) next(); });

  if (!can3D) unseal();
  window.__sealReady = true;
  syncSeal();
  if (pinned()) fromScroll(); else render(sealed() || !can3D ? 0 : 1);

  if (!can3D) return;
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    import('./hero-lock.js?v=7')
      .then((m) => {
        const api = m.mountLock({ figure, stage, labelLayer: $('#lock-labels'), story, onTap: next });
        frame.classList.add('has-3d');
        if (/[?&]lockdebug\b/.test(location.search)) window.__lock = api;
      })
      .catch((err) => {
        root.classList.remove('story-pin');
        figure.dataset.mode = 'static';
        unseal();
        syncSeal();
        render(0);
        console.warn('The 3D lock fell back to still images:', err && err.message);
      });
  };
  const whenIdle = (fn) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 900));
  const arm = () => whenIdle(() => {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); start(); }
    }, { rootMargin: '200px' });
    io.observe(stage);
  });
  if (document.readyState === 'complete') arm();
  else window.addEventListener('load', arm, { once: true });
})();

/* ── ON THE DESK: live local time in Manila ────────────── */
(function deskClock() {
  const el = $('#now-clock');
  if (!el) return;
  const zoneEl = $('#now-zone');
  let fmt;
  try {
    fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', weekday: 'short', hour: 'numeric', minute: '2-digit' });
  } catch (_) { return; }
  // Manila is UTC+8 all year (no daylight saving)
  const viewerOffset = -new Date().getTimezoneOffset() / 60;
  const diff = 8 - viewerOffset;
  if (zoneEl) {
    const rel = diff === 0 ? 'same time as you'
      : `${Math.abs(diff)} ${Math.abs(diff) === 1 ? 'hour' : 'hours'} ${diff > 0 ? 'ahead of' : 'behind'} you`;
    zoneEl.textContent = `Asia/Manila · UTC+8 · ${rel}`;
  }
  const tick = () => {
    const now = new Date();
    el.textContent = fmt.format(now).replace(',', ' ·');
    el.dateTime = new Date(now.getTime() + 8 * 3600e3).toISOString().slice(0, 16) + '+08:00';
    setTimeout(tick, 60000 - (now.getSeconds() * 1000 + now.getMilliseconds()) + 50);
  };
  tick();
})();

/* ── THE WIRE: live public activity from the GitHub REST API ──
   Unauthenticated (60 req/hour per visitor IP, search 10/min), so the
   result is cached in localStorage for 30 minutes. All API text is set
   with textContent, never as HTML. */
(function theWire() {
  const card = $('#wire');
  if (!card) return;
  const USER = 'Patdu-G';
  const CACHE_KEY = 'pgp-wire-v1';
  const TTL = 30 * 60 * 1000;
  const list = $('#wire-list');
  const note = $('#wire-note');
  const statEl = (k) => $(`[data-stat="${k}"]`, card);
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  const PROFILE = `https://github.com/${USER}`;

  function ago(date) {
    const s = (new Date(date).getTime() - Date.now()) / 1000;
    const units = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
    for (const [u, sec] of units) if (Math.abs(s) >= sec) return rtf.format(Math.round(s / sec), u);
    return 'just now';
  }
  const safeUrl = (u) => (typeof u === 'string' && u.startsWith('https://github.com/') ? u : PROFILE);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  async function api(path) {
    const ctrl = 'AbortController' in window ? new AbortController() : null;
    const timer = ctrl && setTimeout(() => ctrl.abort(), 9000);
    try {
      const r = await fetch('https://api.github.com' + path, {
        headers: { Accept: 'application/vnd.github+json' },
        signal: ctrl ? ctrl.signal : undefined,
      });
      if (!r.ok) {
        const err = new Error('GitHub responded ' + r.status);
        err.status = r.status;
        err.reset = Number(r.headers.get('x-ratelimit-reset')) || 0;
        err.limited = r.status === 429 || (r.status === 403 && r.headers.get('x-ratelimit-remaining') === '0');
        throw err;
      }
      return await r.json();
    } finally { if (timer) clearTimeout(timer); }
  }

  async function fetchAll() {
    const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
    const q = (s) => encodeURIComponent(s);
    const [user, events, commits, month] = await Promise.allSettled([
      api(`/users/${USER}`),
      api(`/users/${USER}/events/public?per_page=40`),
      api(`/search/commits?q=${q(`author:${USER}`)}&sort=author-date&order=desc&per_page=8`),
      api(`/search/commits?q=${q(`author:${USER} author-date:>=${since}`)}&per_page=1`),
    ]);
    const ok = (r) => r.status === 'fulfilled';
    const items = [];
    const shas = new Set();
    if (ok(commits) && Array.isArray(commits.value.items)) {
      commits.value.items.forEach((c) => {
        shas.add(c.sha);
        items.push({
          kind: 'Commit',
          msg: String((c.commit && c.commit.message) || '').split('\n')[0].slice(0, 160),
          repo: c.repository ? c.repository.name : '',
          sha: String(c.sha || '').slice(0, 7),
          url: c.html_url,
          date: (c.commit && c.commit.author && c.commit.author.date) || '',
        });
      });
    }
    let lastPush = null;
    if (ok(events) && Array.isArray(events.value)) {
      events.value.forEach((e) => {
        const repo = e.repo ? String(e.repo.name).split('/').pop() : '';
        const p = e.payload || {};
        if (e.type === 'PushEvent') {
          if (!lastPush || e.created_at > lastPush.date) lastPush = { date: e.created_at, repo };
          if (p.head && !shas.has(p.head)) {
            items.push({ kind: 'Push', msg: `Pushed to ${String(p.ref || 'main').replace('refs/heads/', '')}`, repo, sha: String(p.head).slice(0, 7), url: `https://github.com/${e.repo.name}/commit/${p.head}`, date: e.created_at });
          }
        } else if (e.type === 'CreateEvent' && (p.ref_type === 'repository' || p.ref === p.master_branch)) {
          items.push({ kind: 'New repo', msg: p.description ? String(p.description).slice(0, 160) : `Started ${repo}`, repo, sha: '', url: `https://github.com/${e.repo.name}`, date: e.created_at });
        } else if (e.type === 'PublicEvent') {
          items.push({ kind: 'Published', msg: `Made ${repo} public`, repo, sha: '', url: `https://github.com/${e.repo.name}`, date: e.created_at });
        }
      });
    }
    items.sort((a, b) => (a.date < b.date ? 1 : -1));
    // Most recent activity: newest of commit dates and push events
    let last = items.length ? { date: items[0].date, repo: items[0].repo } : null;
    if (lastPush && (!last || lastPush.date > last.date)) last = lastPush;
    const data = {
      repos: ok(user) ? user.value.public_repos : null,
      month: ok(month) ? month.value.total_count : null,
      items: items.slice(0, 5),
      last,
    };
    const failures = [user, events, commits, month].filter((r) => !ok(r)).map((r) => r.reason);
    return { data, failures };
  }

  function renderStats(data) {
    const set = (k, value, sub) => {
      const dd = statEl(k);
      dd.replaceChildren();
      dd.classList.toggle('is-text', k === 'last');
      dd.append(document.createTextNode(value == null ? '—' : String(value)));
      if (sub) dd.append(el('span', 'wire-stat-sub', sub));
    };
    set('repos', data.repos);
    set('month', data.month);
    if (data.last && data.last.date) set('last', ago(data.last.date), data.last.repo);
    else set('last', null);
  }

  function renderItems(items) {
    const frag = document.createDocumentFragment();
    items.forEach((it) => {
      const li = el('li');
      const a = el('a', 'wire-item');
      a.href = safeUrl(it.url);
      a.target = '_blank';
      a.rel = 'noopener';
      const text = el('span', 'wire-text');
      text.append(el('span', 'wire-msg', it.msg || 'Updated'));
      const meta = el('span', 'wire-meta');
      meta.append(document.createTextNode(it.repo || USER));
      if (it.sha) { meta.append(el('span', 'sep', '·')); meta.append(document.createTextNode(it.sha)); }
      if (it.date) {
        meta.append(el('span', 'sep', '·'));
        const t = el('time', '', ago(it.date));
        t.dateTime = it.date;
        meta.append(t);
      }
      text.append(meta);
      const arrow = el('i', 'bi bi-arrow-up-right wire-arrow');
      arrow.setAttribute('aria-hidden', 'true');
      a.append(el('span', 'wire-kind', it.kind), text, arrow);
      li.append(a);
      frag.append(li);
    });
    list.replaceChildren(frag);
  }

  function renderEmpty(err) {
    const li = el('li', 'wire-empty');
    const until = err && err.limited && err.reset
      ? new Date(err.reset * 1000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';
    li.append(el('p', '', 'The wire is quiet for a moment.'));
    li.append(el('small', '', err && err.limited
      ? `GitHub's public API limit was reached for this connection${until ? `; it resets at ${until}` : ''}. The full history is on GitHub.`
      : 'GitHub could not be reached just now. The full history is on GitHub.'));
    list.replaceChildren(li);
    ['repos', 'month', 'last'].forEach((k) => { const dd = statEl(k); dd.classList.remove('is-text'); dd.textContent = '—'; });
  }

  function render(data, savedAt, stale) {
    renderStats(data);
    if (data.items.length) renderItems(data.items);
    else renderEmpty(null);
    note.textContent = stale ? `Saved copy from ${ago(savedAt)} · GitHub is resting` : `Updated ${ago(savedAt)}`;
    card.setAttribute('aria-busy', 'false');
  }

  const readCache = () => { try { return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch (_) { return null; } };
  const writeCache = (data) => { try { localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), data })); } catch (_) { /* private mode */ } };

  async function load(force) {
    const cached = readCache();
    if (!force && cached && Date.now() - cached.t < TTL) { render(cached.data, cached.t, false); return; }
    card.setAttribute('aria-busy', 'true');
    note.textContent = 'Loading from GitHub…';
    try {
      const { data, failures } = await fetchAll();
      const usable = data.items.length || data.repos != null;
      if (usable) {
        writeCache(data);
        render(data, Date.now(), false);
        if (failures.length) note.textContent += ' · partial (GitHub limit)';
        return;
      }
      throw failures[0] || new Error('No data');
    } catch (err) {
      if (cached && cached.data) render(cached.data, cached.t, true);
      else { renderEmpty(err); note.textContent = 'No saved copy yet'; card.setAttribute('aria-busy', 'false'); }
    }
  }

  // Fetch only when the card is about to be seen (saves the visitor's API quota)
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); load(false); }
  }, { rootMargin: '400px' });
  io.observe(card);
  window.pgpWire = { reload: () => load(true) };
})();
