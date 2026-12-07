/* JSON-driven portfolio: fetch -> validate -> render -> interact */
(() => {
  'use strict';

  const DATA_URL = 'data/portfolio.json'; // relative path (works on GitHub Pages subpaths)
  const REQUIRED_KEYS = ['personalInfo', 'socialLinks', 'skills', 'education', 'projects'];

  const $ = (selector, root = document) => root.querySelector(selector);

  /** Create an element safely (uses textContent, never innerHTML). */
  function h(tag, { className, text, attrs } = {}, children = []) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    if (attrs) {
      Object.entries(attrs).forEach(([key, value]) => {
        if (value !== undefined && value !== null) node.setAttribute(key, value);
      });
    }
    children.forEach((child) => child && node.append(child));
    return node;
  }

  function chipList(items) {
    return h('ul', { className: 'chips' }, items.map((item) => h('li', { text: item })));
  }

  /* ---------- Loading, fetching, error handling ---------- */

  const statusBox = $('#status');

  function showLoading() {
    statusBox.replaceChildren(
      h('div', { className: 'spinner', attrs: { 'aria-hidden': 'true' } }),
      h('p', { text: 'Loading portfolio…' })
    );
  }

  function showError(error) {
    const retry = h('button', { className: 'button', text: 'Try again', attrs: { type: 'button' } });
    retry.addEventListener('click', loadAndRender);
    statusBox.replaceChildren(
      h('div', { className: 'error-box', attrs: { role: 'alert' } }, [
        h('h2', { text: 'The portfolio could not be loaded' }),
        h('p', { text: error.message }),
        h('p', { text: 'Check that data/portfolio.json exists, is valid JSON, and that the page is served over http(s) rather than opened as a file.' }),
        retry
      ])
    );
  }

  async function fetchPortfolio() {
    const response = await fetch(DATA_URL, { cache: 'no-cache' });
    if (!response.ok) {
      throw new Error(`Could not load ${DATA_URL} (HTTP ${response.status}).`);
    }
    const data = await response.json();
    const missing = REQUIRED_KEYS.filter((key) => !(key in data));
    if (missing.length) {
      throw new Error(`portfolio.json is missing: ${missing.join(', ')}.`);
    }
    return data;
  }

  /* ---------- Rendering (every list is built with loops/map) ---------- */

  function renderHero(info) {
    $('#hero-name').textContent = info.fullName;
    $('#hero-role').textContent = info.title;
    $('#hero-tagline').textContent = info.tagline;
    const cta = $('#hero-cta');
    cta.textContent = info.cta.label;
    cta.href = info.cta.url;
    const image = $('#hero-image');
    image.src = info.profileImage.src;
    image.alt = info.profileImage.alt;
    $('#brand').textContent = info.fullName;
    document.title = `${info.fullName} | ${info.title}`;
  }

  function renderAbout(about) {
    const cards = [
      h('article', { className: 'info-card' }, [
        h('h3', { text: 'Introduction' }),
        ...about.paragraphs.map((p) => h('p', { text: p }))
      ]),
      h('article', { className: 'info-card' }, [
        h('h3', { text: 'Interests' }),
        chipList(about.interests)
      ]),
      h('article', { className: 'info-card' }, [
        h('h3', { text: 'Goals' }),
        h('p', { text: about.goals })
      ])
    ];
    $('#about-content').replaceChildren(...cards);
  }

  function renderSkills(skills) {
    $('#skills-list').replaceChildren(
      ...skills.map((group) =>
        h('article', { className: 'info-card' }, [
          h('h3', { text: group.category }),
          chipList(group.items)
        ])
      )
    );
  }

  function renderEducation(records) {
    $('#education-list').replaceChildren(
      ...records.map((edu) =>
        h('article', { className: 'info-card' }, [
          h('h3', { text: edu.program }),
          h('p', { className: 'edu-school', text: edu.institution }),
          h('p', { className: 'edu-period', text: edu.period }),
          h('p', { text: edu.description })
        ])
      )
    );
  }

  function renderContact(info, socialLinks) {
    const left = h('div', {}, [
      h('p', { text: info.contactIntro }),
      h('a', { className: 'contact-email', text: info.email, attrs: { href: `mailto:${info.email}` } })
    ]);
    const list = h('ul', { className: 'social-list' }, socialLinks.map((link) =>
      h('li', {}, [
        h('a', { attrs: { href: link.url, target: '_blank', rel: 'noopener noreferrer' } }, [
          h('strong', { text: link.name }),
          link.handle ? h('span', { text: link.handle }) : null
        ])
      ])
    ));
    $('#contact-content').replaceChildren(left, h('nav', { attrs: { 'aria-label': 'Social and profile links' } }, [list]));
  }

  function renderFooter(info) {
    $('#footer-text').textContent = `© ${new Date().getFullYear()} ${info.fullName}. All rights reserved.`;
  }

  
/* ---------- Projects ---------- */

function renderProjects(projects) {
  $('#project-list').replaceChildren(
    ...projects.map((project) =>
      h('article', { className: 'project-card' }, [
        h('img', {
          attrs: {
            src: project.image,
            alt: project.imageAlt || `Screenshot of ${project.title}`,
            loading: 'lazy',
            width: '800',
            height: '500'
          }
        }),

        h('div', { className: 'project-body' }, [
          h('h3', { text: project.title }),

          h('p', { text: project.description }),

          // Technologies used
          h('div', { className: 'project-technologies' }, [
            chipList(project.technologies || [])
            ]),

          // View Project button
          h('a', {
            className: 'card-link',
            text: 'View Project',
            attrs: {
              href: project.link,
              target: '_blank',
              rel: 'noopener noreferrer',
              'aria-label': `View project: ${project.title}`
            }
          })
        ])
      ])
    )
  );
}


  /* ---------- Interactions ---------- */

  // 1. Left slide-out menu
  function setupMenu() {
    const toggle = $('#menu-toggle');
    const nav = $('#site-nav');
    const backdrop = $('#nav-backdrop');
    const closeBtn = $('#nav-close');

    const setOpen = (open) => {
      nav.classList.toggle('is-open', open);
      backdrop.hidden = !open;
      document.body.classList.toggle('no-scroll', open);
      toggle.setAttribute('aria-expanded', String(open));
      if (open) closeBtn.focus();
    };
    const isOpen = () => nav.classList.contains('is-open');

    toggle.addEventListener('click', () => setOpen(!isOpen()));
    closeBtn.addEventListener('click', () => { setOpen(false); toggle.focus(); });
    backdrop.addEventListener('click', () => setOpen(false));
    nav.addEventListener('click', (event) => { if (event.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) { setOpen(false); toggle.focus(); }
    });
  }

  // 2. One section per page: the menu shows a single section at a time (no scrolling between sections)
  const navLinks = [...document.querySelectorAll('.site-nav a')];
  const viewIds = navLinks.map((a) => a.getAttribute('href').slice(1));

  function currentViewId() {
    const requested = location.hash.slice(1);
    return viewIds.includes(requested) ? requested : viewIds[0];
  }

  // 3. Previous / Next buttons (in the footer) that follow the section order of the menu
  function setPagerLink(link, target, arrowText, word) {
    if (!target) { link.hidden = true; return; }
    const label = target.textContent.trim();
    link.hidden = false;
    link.href = target.getAttribute('href');
    link.textContent = arrowText(label);
    link.setAttribute('aria-label', `${word} section: ${label}`);
  }

  function updatePager(index) {
    setPagerLink($('#pager-prev'), navLinks[index - 1], (label) => `← ${label}`, 'Previous');
    setPagerLink($('#pager-next'), navLinks[index + 1], (label) => `${label} →`, 'Next');
  }

  function showView(moveFocus) {
    const current = currentViewId();

    viewIds.forEach((id) => { document.getElementById(id).hidden = id !== current; });
    navLinks.forEach((a) => {
      if (a.getAttribute('href') === `#${current}`) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    updatePager(viewIds.indexOf(current));

    window.scrollTo(0, 0);
    if (moveFocus) {
      const heading = $(`#${current} h1, #${current} h2`);
      if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
    }
  }

  // 4. Arrow-key navigation: Left / Right arrows move between sections
  function setupArrowKeys() {
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if ($('#main').hidden || $('#site-nav').classList.contains('is-open')) return;
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]')) return;

      const next = viewIds.indexOf(currentViewId()) + (event.key === 'ArrowRight' ? 1 : -1);
      if (next < 0 || next >= viewIds.length) return;
      event.preventDefault();
      location.hash = viewIds[next];
    });
  }

  // 5. Dark / light theme toggle (burgundy dark theme is the default; the choice is remembered)
  function setupTheme() {
    const button = $('#theme-toggle');
    const apply = (theme) => {
      document.documentElement.dataset.theme = theme;
      button.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
    };
    let saved = null;
    try { saved = localStorage.getItem('theme'); } catch (e) { /* storage unavailable */ }
    apply(saved === 'light' ? 'light' : 'dark');

    button.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      apply(next);
      try { localStorage.setItem('theme', next); } catch (e) { /* ignore */ }
    });
  }

  /* ---------- Start-up ---------- */

  async function loadAndRender() {
    $('#main').hidden = true;
    showLoading();
    try {
      const data = await fetchPortfolio();
      renderHero(data.personalInfo);
      renderAbout(data.personalInfo.about);
      renderSkills(data.skills);
      renderProjects(data.projects);
      renderEducation(data.education);
      renderContact(data.personalInfo, data.socialLinks);
      renderFooter(data.personalInfo);
      statusBox.replaceChildren();
      $('#main').hidden = false;
      showView(false);
    } catch (error) {
      showError(error);
    }
  }

  window.addEventListener('hashchange', () => { if (!$('#main').hidden) showView(true); });

  setupMenu();
  setupTheme();
  setupArrowKeys();
  loadAndRender();
})();