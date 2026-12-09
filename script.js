
/* ── NAVBAR SCROLL ─────────────────────────────────────── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

/* ── TYPED ROLE ────────────────────────────────────────── */
const roles = [
  'Aspiring Cybersecurity Specialist',
  'Student Developer',
  'Front-End Learner',
  'Iskolar ng Bayan',
];
let ri = 0, ci = 0, deleting = false;
const el = document.getElementById('typed-role');
function type() {
  const word = roles[ri];
  if (!deleting) {
    el.textContent = word.slice(0, ++ci);
    if (ci === word.length) { deleting = true; setTimeout(type, 1800); return; }
  } else {
    el.textContent = word.slice(0, --ci);
    if (ci === 0) { deleting = false; ri = (ri + 1) % roles.length; }
  }
  setTimeout(type, deleting ? 50 : 90);
}
type();

/* ── SCROLL REVEAL ─────────────────────────────────────── */
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) {
      setTimeout(() => e.target.classList.add('visible'), i * 80);
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });
revealEls.forEach(el => io.observe(el));

/* ── SKILL RINGS ───────────────────────────────────────── */
function animateRings(container) {
  container.querySelectorAll('.skill-ring .fill').forEach(circle => {
    const pct = parseFloat(circle.dataset.pct);
    const circumference = 88;
    const offset = circumference - (pct / 100) * circumference;
    circle.style.strokeDashoffset = offset;
  });
}

const ringIO = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      setTimeout(() => animateRings(entry.target), 200);
      ringIO.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });
document.querySelectorAll('#skills-grid').forEach(el => ringIO.observe(el));

/* ── SKILL FILTER ──────────────────────────────────────── */
document.querySelectorAll('.skill-filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.skill-filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    const cards = document.querySelectorAll('.skill-card');
    cards.forEach((card, i) => {
      const match = filter === 'all' || card.dataset.cat === filter;
      card.classList.toggle('hidden', !match);
      if (match) {
        card.style.animationDelay = (i * 40) + 'ms';
        card.classList.remove('animate-in');
        void card.offsetWidth;
        card.classList.add('animate-in');
        setTimeout(() => animateRings(card), i * 40 + 200);
      }
    });
  });
});

/* ── CONTACT FORM ──────────────────────────────────────── */
function handleFormSubmit(btn) {
  btn.textContent = 'Message Sent ✓';
  btn.style.background = '#8DA65C';
  btn.style.color = '#26301B';
  btn.style.cursor = 'default';
  setTimeout(() => {
    btn.textContent = 'Send Message →';
    btn.style.background = '';
    btn.style.color = '';
    btn.style.cursor = '';
  }, 3000);
}

/* ── PHOTO CARD DECK ───────────────────────────────────── */
const photos = [
  'static/img.jpg',
  'static/img2.jpg',
  'static/img3.jpg',

];

let currentPhoto = 0;
let isFlipping = false;

function cyclePhoto() {
  if (isFlipping) return;
  isFlipping = true;

  const inner = document.getElementById('flip-inner');
  const front = document.getElementById('photo-front');
  const back = document.getElementById('photo-back');
  const counter = document.getElementById('photo-counter');

  const nextIndex = (currentPhoto + 1) % photos.length;


  back.src = photos[nextIndex];


  inner.classList.add('flipping');

  setTimeout(() => {

    front.src = photos[nextIndex];
    inner.style.transition = 'none';
    inner.classList.remove('flipping');


    const afterNext = (nextIndex + 1) % photos.length;
    back.src = photos[afterNext];


    setTimeout(() => {
      inner.style.transition = '';
      isFlipping = false;
    }, 50);

    currentPhoto = nextIndex;
    counter.textContent = `${currentPhoto + 1} / ${photos.length}`;
  }, 620);
}


(function () {
  const body = document.getElementById('terminal-body');
  if (!body) return;

  const SEQ = [
    { type: 'cmd', text: 'whoami' },
    { type: 'out', parts: [{ cls: 't-cyan', t: 'patrio_gabriel_patdu' }] },
    { type: 'gap' },

    { type: 'cmd', text: 'ls projects/' },
    { type: 'out', parts: [{ cls: 't-green', t: 'Pagloat/' }, { cls: 't-muted', t: '  ' }, { cls: 't-green', t: 'WarOnDrugs/' }, { cls: 't-muted', t: '  ' }, { cls: 't-green', t: 'Petals/' }, { cls: 't-muted', t: '  ' }, { cls: 't-green', t: 'survAIval/' }] },
    { type: 'gap' },

    { type: 'cmd', text: 'cat Pagloat/readme.md' },
    { type: 'out', parts: [{ cls: 't-white', t: 'PHP cruise booking website' }] },
    { type: 'out', parts: [{ cls: 't-comment', t: '# MySQL · Bootstrap · XAMPP' }] },
    { type: 'gap' },

    { type: 'cmd', text: 'cat WarOnDrugs/readme.md' },
    { type: 'out', parts: [{ cls: 't-white', t: '2D shooter — political commentary' }] },
    { type: 'out', parts: [{ cls: 't-comment', t: '# Python · pygame' }] },
    { type: 'gap' },

    { type: 'cmd', text: 'cat Petals/readme.md' },
    { type: 'out', parts: [{ cls: 't-white', t: 'Niche perfume e-commerce store' }] },
    { type: 'out', parts: [{ cls: 't-comment', t: '# HTML · CSS · JS · PHP' }] },
    { type: 'gap' },

    { type: 'cmd', text: 'cat tungtungtungsahur.md' },
    { type: 'out', parts: [{ cls: 't-white', t: '67676767' }] },
    { type: 'out', parts: [{ cls: 't-comment', t: '# HTML · CSS · JS · PHP' }] },
    { type: 'gap' },

    { type: 'cmd', text: 'echo $STATUS' },
    { type: 'out', parts: [{ cls: 't-cyan', t: 'always_learning...' }, { cls: 't-cyan', t: '∞' }] },
    { type: 'idle' },
  ];

  let li = 0, ci = 0, cursorEl = null, cmdSpan = null;

  function removeCursor() {
    if (cursorEl) { cursorEl.remove(); cursorEl = null; }
  }

  function addCursor(parent) {
    removeCursor();
    cursorEl = document.createElement('span');
    cursorEl.className = 't-cursor';
    parent.appendChild(cursorEl);
  }

  function newLine() {
    const d = document.createElement('div');
    d.className = 't-line';
    body.appendChild(d);
    return d;
  }

  function tick() {
    if (li >= SEQ.length) return;
    const step = SEQ[li];

    if (step.type === 'gap') {
      const g = document.createElement('div');
      g.className = 't-gap';
      body.appendChild(g);
      li++; setTimeout(tick, 60); return;
    }

    if (step.type === 'idle') {
      const d = newLine();
      const p = document.createElement('span');
      p.className = 't-prompt'; p.textContent = '→ '; d.appendChild(p);
      addCursor(d); li++;
      setTimeout(restart, 5000); return;
    }

    if (step.type === 'cmd') {
      if (ci === 0) {
        const d = newLine();
        const p = document.createElement('span');
        p.className = 't-prompt'; p.textContent = '→ '; d.appendChild(p);
        cmdSpan = document.createElement('span');
        cmdSpan.className = 't-cmd'; d.appendChild(cmdSpan);
        addCursor(d);
      }
      if (ci < step.text.length) {
        cmdSpan.textContent += step.text[ci++];
        setTimeout(tick, 50 + Math.random() * 40);
      } else {
        removeCursor(); ci = 0; li++;
        setTimeout(tick, 280);
      }
      return;
    }

    if (step.type === 'out') {
      const d = newLine();
      step.parts.forEach(pt => {
        const s = document.createElement('span');
        s.className = pt.cls; s.textContent = pt.t; d.appendChild(s);
      });
      li++; setTimeout(tick, 140); return;
    }
  }

  function restart() {
    body.innerHTML = ''; li = 0; ci = 0; cursorEl = null; cmdSpan = null;
    setTimeout(tick, 400);
  }

  setTimeout(tick, 800);
})();

/* ── ABOUT TERMINAL ──────────────────────────────────────── */
const aboutLines = [
  { type: 'cmd', prompt: 'gab@dev:~$', cmd: 'whoami' },
  { type: 'out', parts: [{ cls: 't-green', text: 'Patrio Gabriel Patdu' }, { cls: 't-muted', text: '(Gab)' }] },
  { type: 'gap' },
  { type: 'cmd', prompt: 'gab@dev:~$', cmd: 'cat bio.txt' },
  { type: 'out', parts: [{ cls: 't-white', text: 'Student Developer with a passion for securing systems and building web applications.' }] },
  { type: 'out', parts: [{ cls: 't-white', text: 'Cybersecurity, Backend Development, Web Technologies, and Network Architecture' }] },
  { type: 'out', parts: [{ cls: 't-white', text: 'Understanding how to Build and how to Break.' }] },
  { type: 'gap' },
  { type: 'out', parts: [{ cls: 't-white', text: 'Always learning, always building.' }] },
  { type: 'out', parts: [{ cls: 't-white', text: 'Student Developer .' }] },
  { type: 'gap' },
  { type: 'cmd', prompt: 'gab@dev:~$', cmd: 'cat info.json' },
  { type: 'out', parts: [{ cls: 't-muted', text: '{' }] },
  { type: 'out', parts: [{ cls: 't-muted', text: '  ' }, { cls: 't-cyan', text: '"location"' }, { cls: 't-muted', text: ':' }, { cls: 't-yellow', text: ' "Tanauan City, Batangas, Philippines"' }, { cls: 't-muted', text: ',' }] },
  { type: 'out', parts: [{ cls: 't-muted', text: '  ' }, { cls: 't-cyan', text: '"status"' }, { cls: 't-muted', text: ':' }, { cls: 't-green', text: ' "New Projects: Loading"' }, { cls: 't-muted', text: ',' }] },
  { type: 'out', parts: [{ cls: 't-muted', text: '  ' }, { cls: 't-cyan', text: '"focus"' }, { cls: 't-muted', text: ':' }, { cls: 't-yellow', text: ' "AI/ML Enthusiast"' }, { cls: 't-muted', text: ',' }] },
  { type: 'out', parts: [{ cls: 't-muted', text: '  ' }, { cls: 't-cyan', text: '"stack"' }, { cls: 't-muted', text: ':' }, { cls: 't-yellow', text: ' ["HTML","CSS","JS","PHP, Python, C++"]' }] },
  { type: 'out', parts: [{ cls: 't-muted', text: '}' }] },
  { type: 'gap' },
  { type: 'cursor' },
];

function buildAboutTerminal() {
  const body = document.getElementById('about-terminal-body');
  if (!body) return;

  let i = 0;
  function next() {
    if (i >= aboutLines.length) return;
    const def = aboutLines[i++];
    const row = document.createElement('div');

    if (def.type === 'gap') {
      row.className = 't-gap';
      body.appendChild(row);
      setTimeout(next, 60);
      return;
    }
    if (def.type === 'cursor') {
      row.className = 't-line';
      const p = document.createElement('span'); p.className = 't-prompt'; p.textContent = 'gab@dev:~$';
      const c = document.createElement('span'); c.className = 't-cursor';
      row.appendChild(p); row.appendChild(c);
      body.appendChild(row);
      return;
    }

    row.className = 't-line';

    if (def.type === 'cmd') {
      const p = document.createElement('span'); p.className = 't-prompt'; p.textContent = def.prompt;
      const c = document.createElement('span'); c.className = 't-cmd'; c.textContent = def.cmd;
      row.appendChild(p); row.appendChild(c);
      body.appendChild(row);
      setTimeout(next, 180);
      return;
    }


    body.appendChild(row);
    let si = 0;
    function nextSpan() {
      if (si >= def.parts.length) { setTimeout(next, 40); return; }
      const s = def.parts[si++];
      const el = document.createElement('span'); el.className = s.cls; el.textContent = s.text;
      row.appendChild(el);
      setTimeout(nextSpan, 18);
    }
    nextSpan();
  }
  next();
}


const aboutTerminalTarget = document.getElementById('about-terminal-body');
if (aboutTerminalTarget) {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { buildAboutTerminal(); obs.disconnect(); } });
  }, { threshold: 0.3 });
  obs.observe(aboutTerminalTarget);
}


(function () {
  const TESTIMONIALS = [
    {
      id: 'testi-body-0',
      name: 'Prof',
      role: 'IT Instructor',
      quote: 'He takes feedback seriously and always comes back with something better.',
    },
    {
      id: 'testi-body-1',
      name: 'Groupmate',
      role: 'Student Developer',
      quote: ' Gab made sure the code was clean and the design was on point.',
    },
    {
      id: 'testi-body-2',
      name: 'Developer ',
      role: 'Classmate',
      quote: 'Fast learner, good communicator, very solid developer.',
    },
  ];

  function buildSequence(t) {
    return [
      { type: 'out', parts: [{ cls: 'tt-muted', t: '→ connecting to peer...' }] },
      { type: 'out', parts: [{ cls: 'tt-green', t: '→ handshake OK' }] },
      { type: 'gap' },
      { type: 'out', parts: [{ cls: 'tt-cyan', t: '[' + t.name + ']:' }] },
      { type: 'msg', text: t.quote },
      { type: 'gap' },
      { type: 'out', parts: [{ cls: 'tt-muted', t: '→ session: ' }, { cls: 'tt-comment', t: t.role }] },
      { type: 'out', parts: [{ cls: 'tt-green', t: '→ verified ✓' }] },
      { type: 'idle' },
    ];
  }

  function runTerminal(bodyEl, sequence, onDone) {
    let li = 0, ci = 0, cursorEl = null, msgSpan = null;

    function removeCursor() {
      if (cursorEl) { cursorEl.remove(); cursorEl = null; }
    }

    function addCursor(parent) {
      removeCursor();
      cursorEl = document.createElement('span');
      cursorEl.className = 'tt-cursor';
      parent.appendChild(cursorEl);
    }

    function newLine() {
      const d = document.createElement('div');
      d.className = 'testi-line';
      bodyEl.appendChild(d);
      return d;
    }

    function tick() {
      if (li >= sequence.length) return;
      const step = sequence[li];

      if (step.type === 'gap') {
        const g = document.createElement('div');
        g.className = 'testi-gap';
        bodyEl.appendChild(g);
        li++; setTimeout(tick, 60); return;
      }

      if (step.type === 'idle') {
        const d = newLine();
        const p = document.createElement('span');
        p.className = 'tt-muted'; p.textContent = '→ '; d.appendChild(p);
        addCursor(d); li++;

        setTimeout(() => onDone(), 4000);
        return;
      }

      if (step.type === 'out') {
        const d = newLine();
        step.parts.forEach(pt => {
          const s = document.createElement('span');
          s.className = pt.cls; s.textContent = pt.t; d.appendChild(s);
        });
        li++; setTimeout(tick, 120); return;
      }

      if (step.type === 'msg') {
        if (ci === 0) {
          const d = newLine();
          msgSpan = document.createElement('span');
          msgSpan.className = 'tt-msg'; d.appendChild(msgSpan);
          addCursor(d);
        }
        if (ci < step.text.length) {
          msgSpan.textContent += step.text[ci++];
          setTimeout(tick, 28 + Math.random() * 20);
        } else {
          removeCursor(); ci = 0; li++;
          setTimeout(tick, 300);
        }
        return;
      }
    }

    tick();
  }

  function startTerminal(idx) {
    const bodyEl = document.getElementById(TESTIMONIALS[idx].id);

    function run() {

      bodyEl.style.transition = 'opacity 0.4s ease';
      bodyEl.style.opacity = '0';
      setTimeout(() => {
        bodyEl.innerHTML = '';
        bodyEl.style.opacity = '1';
        runTerminal(bodyEl, buildSequence(TESTIMONIALS[idx]), () => {

          setTimeout(run, 1000);
        });
      }, 400);
    }

    run();
  }


  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const idx = parseInt(entry.target.dataset.testi);
        const delay = idx * 600;
        setTimeout(() => startTerminal(idx), delay);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.testi-terminal').forEach(el => observer.observe(el));
})();



const stackData = [
  {
    num: '01 / FEATURED',
    title: 'Pagloat',
    desc: 'A full cruise booking website built in PHP and MySQL on XAMPP. Features a custom dark design system, session-based auth, and dynamic content management.',
    img: 'static/paglaot.jpg',
    tags: ['PHP', 'MySQL', 'Bootstrap', 'XAMPP'],
    link: '#'
  },
  {
    num: '02',
    title: 'Petals',
    desc: 'A niche perfume e-commerce store selling designer and artisan scents. Built with a focus on elegant UI and smooth shopping experience.',
    img: 'static/petals.jpg',
    tags: ['HTML', 'CSS', 'JavaScript', 'PHP'],
    link: '#'
  },
  {
    num: '03',
    title: 'War on Drugs',
    desc: 'A 2D shooter game built in Python as a political commentary piece. Explores serious social themes through the lens of interactive media.',
    img: 'static/warpics.jpg',
    tags: ['Python', 'pygame'],
    link: '#'
  },
  {
    num: '04 / FEATURED',
    title: 'survAIval',
    desc: 'An all-around barangay website where you can find announcements, report incidents, and a general tool for your barangay community.',
    img: 'static/survive.png',
    tags: ['Web App', 'Community', 'Announcements', 'Incident Reports'],
    link: '#'
  }
  ,
  {
    num: '05',
    title: 'Act 01 — Bento',
    desc: 'YOUR DESCRIPTION HERE.',
    img: 'static/act01.jpg',
    tags: ['HTML', 'CSS'],
    link: 'https://patdu-g.github.io/Academics/Act_01_Bento/'
  },
  {
    num: '06',
    title: 'Act 02',
    desc: 'YOUR DESCRIPTION HERE.',
    img: 'static/act02.jpg',
    tags: ['HTML', 'CSS'],
    link: 'https://patdu-g.github.io/Academics/Act_02/'
  },
  {
    num: '07',
    title: 'Midterms',
    desc: 'YOUR DESCRIPTION HERE.',
    img: 'static/midterms.jpg',
    tags: ['HTML', 'CSS', 'JavaScript'],
    link: 'https://patdu-g.github.io/Academics/midterms/'
  }
];

let stackIndex = 0;


function buildMarquee() {
  const track = document.getElementById('marquee-track');
  if (!track || track.dataset.built === '1') return;

  const STAR = String.fromCharCode(9733);

  const html = stackData.map((p, i) => {
    const featured = /FEATURED/i.test(p.num)
      ? '<span class="featured-badge">' + STAR + ' FEATURED</span>'
      : '';
    const tags = p.tags.map(t => '<span class="project-tag">' + t + '</span>').join('');
    return (
      '<div class="project-card" onclick="openStackDetail(' + i + ')">' +
      '<div class="project-preview">' +
      '<img src="' + p.img + '" alt="' + p.title + ' preview" class="project-img" />' +
      '<div class="project-img-overlay"></div>' +
      featured +
      '</div>' +
      '<div class="project-card-body">' +
      '<div class="project-num">' + p.num + '</div>' +
      '<div class="project-title">' + p.title + '</div>' +
      '<p class="project-desc">' + p.desc + '</p>' +
      '<div class="project-tags">' + tags + '</div>' +
      '<a href="' + p.link + '" class="project-link">' +
      '<i class="bi bi-arrow-right"></i> View Project' +
      '</a>' +
      '</div>' +
      '</div>'
    );
  }).join('');


  track.innerHTML = html + html;
  track.dataset.built = '1';
}

function setProjectView(view) {
  document.getElementById('projects-index-view').style.display = view === 'index' ? '' : 'none';
  document.getElementById('projects-grid-view').style.display = view === 'grid' ? '' : 'none';
  document.getElementById('projects-stack-view').style.display = view === 'stack' ? '' : 'none';
  document.getElementById('btn-index').classList.toggle('active', view === 'index');
  document.getElementById('btn-grid').classList.toggle('active', view === 'grid');
  document.getElementById('btn-stack').classList.toggle('active', view === 'stack');
  if (view === 'index') buildProjectIndex();
  if (view === 'grid') buildMarquee();
  if (view === 'stack') renderStack();
}

/* ── PROJECT INDEX (editorial table of contents) ───────── */
function buildProjectIndex() {
  const list = document.getElementById('project-index');
  if (!list || list.dataset.built === '1') return;
  const preview = document.getElementById('index-preview');
  const previewImg = preview ? preview.querySelector('img') : null;

  list.innerHTML = stackData.map((p, i) => {
    const num = p.num.split('/')[0].trim();
    const featured = /FEATURED/i.test(p.num) ? '<span class="index-feat">&#9733; Featured</span>' : '';
    return (
      '<li>' +
      '<button type="button" class="index-row" data-index="' + i + '" onclick="openStackDetail(' + i + ')">' +
      '<span class="index-num">' + num + '</span>' +
      '<span class="index-title">' + p.title + featured + '</span>' +
      '<span class="index-tags">' + p.tags.join(' · ') + '</span>' +
      '<span class="index-arrow"><i class="bi bi-arrow-right"></i></span>' +
      '</button>' +
      '</li>'
    );
  }).join('');
  list.dataset.built = '1';

  if (!preview || !previewImg) return;
  list.querySelectorAll('.index-row').forEach(row => {
    row.addEventListener('mouseenter', () => {
      previewImg.src = stackData[row.dataset.index].img;
      previewImg.alt = stackData[row.dataset.index].title + ' preview';
      preview.classList.add('visible');
    });
    row.addEventListener('mouseleave', () => preview.classList.remove('visible'));
  });
  list.addEventListener('mousemove', (e) => {
    preview.style.left = (e.clientX + 170) + 'px';
    preview.style.top = e.clientY + 'px';
  });
}


document.addEventListener('DOMContentLoaded', () => { buildProjectIndex(); buildMarquee(); });
if (document.readyState !== 'loading') { buildProjectIndex(); buildMarquee(); }

function renderStack() {
  const cards = document.querySelectorAll('.stack-card');
  const total = cards.length;


  cards.forEach((card, i) => {
    const isActive = i === stackIndex;
    card.style.opacity = isActive ? '1' : '0';
    card.style.zIndex = isActive ? '10' : '0';
    card.style.transform = 'translateY(0) scale(1)';
  });


  const prevIndex = (stackIndex - 1 + total) % total;
  const nextIndex = (stackIndex + 1) % total;
  const prev = stackData[prevIndex];
  const next = stackData[nextIndex];

  document.getElementById('peek-prev-img').src = prev.img;
  document.getElementById('peek-prev-num').textContent = prev.num;
  document.getElementById('peek-prev-title').textContent = prev.title;
  document.getElementById('peek-prev-tags').innerHTML = prev.tags.map(t => `<span class="project-tag">${t}</span>`).join('');

  document.getElementById('peek-next-img').src = next.img;
  document.getElementById('peek-next-num').textContent = next.num;
  document.getElementById('peek-next-title').textContent = next.title;
  document.getElementById('peek-next-tags').innerHTML = next.tags.map(t => `<span class="project-tag">${t}</span>`).join('');
}

function stackNav(dir) {
  const total = stackData.length;
  stackIndex = (stackIndex + dir + total) % total;
  closeStackDetail();
  renderStack();
}

function openStackDetail(index) {
  const d = stackData[index];
  document.getElementById('detail-num').textContent = d.num;
  document.getElementById('detail-title').textContent = d.title;
  document.getElementById('detail-desc').textContent = d.desc;
  document.getElementById('detail-img').src = d.img;
  document.getElementById('detail-link').href = d.link;
  const qrWrap = document.getElementById('detail-qr-wrap');
  const qrImg = document.getElementById('detail-qr');
  if (/^https?:\/\//i.test(d.link)) {
    qrImg.src = 'https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=0&color=26301b&bgcolor=ffffff&data=' + encodeURIComponent(d.link);
    qrWrap.style.display = '';
  } else {
    qrImg.removeAttribute('src');
    qrWrap.style.display = 'none';
  }
  document.getElementById('detail-tags').innerHTML = d.tags.map(t => `<span class="project-tag">${t}</span>`).join('');
  document.getElementById('stack-modal-overlay').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeStackDetail() {
  document.getElementById('stack-modal-overlay').classList.remove('active');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeStackDetail();
});
