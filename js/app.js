/* ============================================================================
   PRANAV.BI — DATA HYDRATION, GITHUB API SYNC & INTERACTIVE CONTROLS
   ============================================================================ */

// 1. Dynamic Footer Year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// 2. Theme Toggle (Shared with venom.js via window.PP_DARK)
const rootEl = document.documentElement;
const themeBtn = document.getElementById('theme-btn');
window.PP_DARK = localStorage.getItem('pp-theme') === 'dark' ? 1 : 0;

function applyThemeState() {
  rootEl.classList.toggle('dark', window.PP_DARK === 1);
  if (themeBtn) themeBtn.textContent = window.PP_DARK ? '☀️' : '🌙';
}
applyThemeState();

if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    window.PP_DARK = window.PP_DARK ? 0 : 1;
    localStorage.setItem('pp-theme', window.PP_DARK ? 'dark' : 'light');
    applyThemeState();
  });
}

// 3. Mobile Hamburger Drawer
const menuBtn = document.getElementById('menu-btn');
const navLinks = document.getElementById('nav-links');

if (menuBtn && navLinks) {
  menuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = navLinks.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    menuBtn.textContent = isOpen ? '✕' : '☰';
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.textContent = '☰';
    });
  });

  document.addEventListener('click', (e) => {
    if (!navLinks.contains(e.target) && e.target !== menuBtn) {
      navLinks.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.textContent = '☰';
    }
  });
}

// 4. Scroll Reveal Observer
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((entry, idx) => {
    if (entry.isIntersecting) {
      entry.target.style.transitionDelay = Math.min(idx * 60, 240) + 'ms';
      entry.target.classList.add('in');
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

function observeReveals() {
  document.querySelectorAll('.reveal:not(.in)').forEach((el) => revealObs.observe(el));
}
observeReveals();

// 5. Navigation Scroll Spy
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach((s) => {
    if (window.scrollY >= s.offsetTop - 200) current = s.id;
  });
  navAnchors.forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
  });
}, { passive: true });

// 6. Skill Filter Tabs
function bindSkillFilters() {
  const filterBtns = document.querySelectorAll('#skill-filters .btn');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.cat;
      document.querySelectorAll('.skill-group').forEach((card) => {
        card.style.display = (cat === 'all' || card.dataset.cat === cat) ? 'block' : 'none';
      });
    });
  });
}

// Helper to strip // and /* */ comments from resume.json before JSON.parse
function parseJSONWithComments(rawText) {
  const withoutComments = rawText.replace(/\\"|"(?:\\"|[^"])*"|(\/\/.*|\/\*[\s\S]*?\*\/)/g, (m, g) => (g ? '' : m));
  return JSON.parse(withoutComments);
}

// 7. Hydrate Portfolio from resume.json
async function loadResumeJSON() {
  try {
    const res = await fetch('resume.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('resume.json not found');
    const raw = await res.text();
    const data = parseJSONWithComments(raw);

    // Nav labels
    if (data.nav) {
      if (data.nav.about) document.getElementById('nav-about').textContent = data.nav.about;
      if (data.nav.experience) document.getElementById('nav-experience').textContent = data.nav.experience;
      if (data.nav.projects) document.getElementById('nav-projects').textContent = data.nav.projects;
      if (data.nav.skills) document.getElementById('nav-skills').textContent = data.nav.skills;
      if (data.nav.academics) document.getElementById('nav-education').textContent = data.nav.academics;
      if (data.nav.contact) document.getElementById('nav-contact').textContent = data.nav.contact;
    }

    // Hero & Dossier
    if (data.hero) {
      if (data.hero.brand) document.getElementById('brand-name').textContent = data.hero.brand;
      if (data.hero.badge) document.getElementById('hero-badge').textContent = data.hero.badge;
      if (data.hero.name) {
        document.getElementById('hero-name').textContent = data.hero.name;
        document.getElementById('footer-name').textContent = data.hero.name.toUpperCase();
        const initials = data.hero.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
        document.getElementById('initials').textContent = initials;
      }
      if (data.hero.headline) document.getElementById('hero-headline').textContent = data.hero.headline;
      if (data.hero.role) document.getElementById('hero-role').textContent = data.hero.role;
      if (data.hero.bio) document.getElementById('hero-bio').innerHTML = data.hero.bio;
      if (data.hero.cta_primary) document.getElementById('hero-cta-primary').textContent = data.hero.cta_primary;
      if (data.hero.cta_secondary) {
        const secBtn = document.getElementById('hero-cta-secondary');
        secBtn.textContent = data.hero.cta_secondary;
        if (data.hero.resume_file) secBtn.href = data.hero.resume_file;
        bindResumeDownloadButtons(data.hero.resume_file || 'Resume.pdf');
      }
      if (data.hero.photo) {
        document.getElementById('profile-img').src = data.hero.photo;
      }
      if (data.hero.location) {
        document.getElementById('footer-location').textContent = data.hero.location.toUpperCase();
      }

      // Contact Strip & Contact Section Buttons
      const cleanPhone = (data.hero.phone || '').replace(/\s+/g, '');
      document.getElementById('hero-contact').innerHTML = `
        <a href="mailto:${data.hero.email}">✉ ${data.hero.email}</a>
        <a href="tel:${cleanPhone}">✆ ${data.hero.phone}</a>
        <a href="${data.hero.linkedin}" target="_blank" rel="noopener">in LinkedIn</a>
        <span>📍 ${data.hero.location}</span>
      `;

      document.getElementById('contact-container').innerHTML = `
        <div class="text-box"><a href="tel:${cleanPhone}" class="btn btn-white btn-sm">✆ ${data.hero.phone}</a></div>
        <div class="text-box"><a href="${data.hero.linkedin}" target="_blank" rel="noopener" class="btn btn-white btn-sm">in LinkedIn</a></div>
        <div class="text-box"><a href="${data.hero.resume_file || 'Resume.pdf'}" download="Pranav_Patel_Business_Analyst_Resume.pdf" class="btn btn-white btn-sm js-resume-dl">⬇ Résumé PDF</a></div>
      `;

      const venomBtn = document.getElementById('venom');
      if (venomBtn && data.hero.email) {
        const subject = encodeURIComponent('Hiring Inquiry - Pranav Patel');
        venomBtn.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(data.hero.email)}&su=${subject}`;
        venomBtn.target = '_blank';
        venomBtn.rel = 'noopener';
      }

      // KPI Tiles
      if (Array.isArray(data.hero.stats)) {
        document.getElementById('stats-container').innerHTML = data.hero.stats.map((s) => `
          <div class="kpi-tile"><b>${s.value}</b><span>${s.label}</span></div>
        `).join('');
      }
    }

    // Section Headings
    if (data.sections) {
      const s = data.sections;
      if (s.about) {
        document.getElementById('about-eyebrow').textContent = s.about.eyebrow;
        document.getElementById('about-title').innerHTML = s.about.title;
      }
      if (s.experience) {
        document.getElementById('exp-eyebrow').textContent = s.experience.eyebrow;
        document.getElementById('exp-title').innerHTML = s.experience.title;
      }
      if (s.projects) {
        document.getElementById('proj-eyebrow').textContent = s.projects.eyebrow;
        document.getElementById('proj-title').innerHTML = s.projects.title;
      }
      if (s.skills) {
        document.getElementById('skills-eyebrow').textContent = s.skills.eyebrow;
        document.getElementById('skills-title').innerHTML = s.skills.title;
      }
      if (s.education) {
        document.getElementById('edu-eyebrow').textContent = s.education.eyebrow;
        document.getElementById('edu-title').innerHTML = s.education.title;
      }
      if (s.contact) {
        document.getElementById('contact-eyebrow').textContent = s.contact.eyebrow;
        document.getElementById('contact-title').textContent = s.contact.title;
        document.getElementById('contact-subtitle').textContent = s.contact.subtitle;
      }
    }

    // About Panels
    if (Array.isArray(data.about)) {
      document.getElementById('about-container').innerHTML = data.about.map((p) => `
        <div class="panel about-text reveal"><p>${p}</p></div>
      `).join('');
    }

    // Experience Panels
    if (Array.isArray(data.experience)) {
      document.getElementById('experience-container').innerHTML = data.experience.map((exp) => `
        <div class="panel exp-card reveal">
          <div class="exp-top">
            <div>
              <h3>${exp.title}</h3>
              <div class="exp-sub">${exp.company}</div>
            </div>
            <span class="exp-tag">${exp.duration}</span>
          </div>
          <ul class="exp-points">
            ${exp.bullets.map((b) => `<li>${b}</li>`).join('')}
          </ul>
        </div>
      `).join('');
    }

    // Skills & Dynamic Filter Pills
    if (Array.isArray(data.skills)) {
      const filtersEl = document.getElementById('skill-filters');
      filtersEl.innerHTML = `<button class="btn btn-white btn-sm active" data-cat="all">All Skills</button>` +
        data.skills.map((g) => `<button class="btn btn-white btn-sm" data-cat="${g.category}">${g.short_label || g.category}</button>`).join('');

      document.getElementById('skills-grid').innerHTML = data.skills.map((g) => `
        <div class="panel skill-group reveal" data-cat="${g.category}">
          <h3>${g.category}</h3>
          <div class="chips">
            ${g.items.map((item) => `<span class="chip">${item}</span>`).join('')}
          </div>
        </div>
      `).join('');
      bindSkillFilters();
    }

    // Education Panels
    if (Array.isArray(data.education)) {
      document.getElementById('education-container').innerHTML = data.education.map((edu) => `
        <div class="panel edu-card reveal">
          <span class="edu-year">${edu.year}</span>
          <h3>${edu.degree}</h3>
          <p>${edu.school}</p>
        </div>
      `).join('');
    }

    // Achievement Milestone Banner
    if (Array.isArray(data.achievements)) {
      document.getElementById('achievements-container').innerHTML = data.achievements.map((ach) => `
        <div class="milestone-card reveal">
          <div class="milestone-icon">${ach.icon}</div>
          <p>${ach.text}</p>
        </div>
      `).join('');
    }

    // Footer Note
    if (data.footer && data.footer.text) {
      document.getElementById('footer-text').textContent = data.footer.text.toUpperCase();
    }

    observeReveals();

    // Load GitHub Repositories using username, featured list & exclude list from resume.json
    const ghUser = (data.github && data.github.username) || 'pranavv-patel';
    const primaryRepos = (data.github && Array.isArray(data.github.primary))
      ? data.github.primary
      : ((data.github && Array.isArray(data.github.featured)) ? data.github.featured : []);
    const hiddenRepos = (data.github && data.github.exclude) || [`${ghUser}.github.io`, 'my-first-project'];
    loadGitHubRepos(ghUser, primaryRepos, hiddenRepos);

  } catch (err) {
    console.warn('Using fallback HTML content (resume.json notice):', err.message);
    loadGitHubRepos('pranavv-patel', [], ['pranavv-patel.github.io', 'my-first-project']);
  }
}

// 8. Fetch Live GitHub Repositories (Approach B: Featured repos pin first & span 2 columns)
async function loadGitHubRepos(githubUser, featuredNames = [], excludedNames = []) {
  const projectsGrid = document.getElementById('projects-grid');
  try {
    const res = await fetch(`https://api.github.com/users/${githubUser}/repos?sort=updated&per_page=100`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to load repos');
    let repos = await res.json();
    repos = repos.filter((r) => !excludedNames.includes(r.name) && !r.name.startsWith('.'));

    // Helper: A repo is Primary if it has the "primary" topic on GitHub
    const hasPrimaryTopic = (repo) =>
      Array.isArray(repo.topics) && repo.topics.some((t) => t.toLowerCase() === 'primary');

    // Sort: repos tagged with GitHub topic "primary" appear first
    repos.sort((a, b) => {
      const pA = hasPrimaryTopic(a) ? 1 : 0;
      const pB = hasPrimaryTopic(b) ? 1 : 0;
      return pB - pA;
    });

    projectsGrid.innerHTML = '';
    if (!repos.length) {
      projectsGrid.innerHTML = '<p class="loading-msg">No public repositories found.</p>';
      return;
    }

    repos.forEach((repo) => {
      const isPrimary = hasPrimaryTopic(repo);
      const branch = repo.default_branch || 'main';
      const imgUrl = `https://raw.githubusercontent.com/${githubUser}/${repo.name}/${branch}/screenshot.png`;
      const fallback = 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80';
      const visibleTopics = (repo.topics || []).filter((t) => t.toLowerCase() !== 'primary');
      const tags = visibleTopics.length
        ? visibleTopics.slice(0, isPrimary ? 5 : 2).map((t) => `<span>${t}</span>`).join('')
        : (repo.language ? `<span>${repo.language}</span>` : '');

      projectsGrid.insertAdjacentHTML('beforeend', `
        <article class="panel proj-card ${isPrimary ? 'proj-primary' : 'proj-secondary'} reveal in">
          <div class="proj-img"><img src="${imgUrl}" alt="${repo.name}" loading="lazy" onerror="this.src='${fallback}'"></div>
          ${isPrimary ? '<span class="proj-badge">★ Primary Project</span>' : ''}
          <h3>${repo.name.replace(/[-_]/g, ' ')}</h3>
          <p>${repo.description || 'Data analysis and business intelligence solution.'}</p>
          <div class="proj-tags">${tags}</div>
          <div class="proj-btns">
            <div class="text-box">
              <a href="${repo.html_url}" target="_blank" rel="noopener" class="btn btn-white">&lt;/&gt; Code</a>
            </div>
            <div class="text-box">
              <a href="${repo.homepage || repo.html_url}" target="_blank" rel="noopener" class="btn btn-dark">Demo ↗</a>
            </div>
          </div>
        </article>
      `);
    });
  } catch (err) {
    projectsGrid.innerHTML = '<p class="loading-msg">Unable to load GitHub repositories offline.</p>';
  }
}

loadResumeJSON();


// Bulletproof PDF Resume Download Handler (event-delegated so Hero + Bottom buttons ALWAYS work)
let ACTIVE_RESUME_FILE = 'Resume.pdf';

async function triggerResumeDownload(e, preferredFile) {
  e.preventDefault();
  const candidates = [preferredFile, ACTIVE_RESUME_FILE, 'Resume.pdf', 'resume.pdf'].filter(Boolean);
  const uniqueFiles = [...new Set(candidates)];

  for (const file of uniqueFiles) {
    try {
      const response = await fetch(file, { cache: 'no-store' });
      const contentType = response.headers.get('content-type') || '';
      if (response.ok && !contentType.includes('text/html')) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Pranav_Patel_Business_Analyst_Resume.pdf';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        return;
      }
    } catch (_) {
      // Try next candidate
    }
  }
  // Fallback: open directly in new tab if fetch is blocked (e.g., local file:// preview)
  window.open(preferredFile || ACTIVE_RESUME_FILE || 'Resume.pdf', '_blank', 'noopener');
}

function bindResumeDownloadButtons(preferredFile = 'Resume.pdf') {
  ACTIVE_RESUME_FILE = preferredFile || 'Resume.pdf';
}

document.addEventListener('click', (e) => {
  const dlBtn = e.target.closest('.js-resume-dl');
  if (dlBtn) {
    triggerResumeDownload(e, dlBtn.getAttribute('href') || ACTIVE_RESUME_FILE);
  }
});
