/* ============================================================
   PORTFOLIO — Debaprasad Paul
   JavaScript: Scroll Animations, Navigation, Interactivity
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ── ELEMENTS ──────────────────────────────────────────────────
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const navAnchors = navLinks.querySelectorAll('a');
  const sections = document.querySelectorAll('.section, section');
  const reveals = document.querySelectorAll('.reveal');

  // ── 1. SCROLL REVEAL ANIMATION ────────────────────────────────
  // Uses IntersectionObserver to lazily add `.visible` class
  // when elements scroll into the viewport.
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Once revealed, stop observing for performance
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  reveals.forEach(el => revealObserver.observe(el));

  // ── 2. NAVBAR: Shrink on Scroll ───────────────────────────────
  // Adds `.scrolled` class when page is scrolled past 50px
  let lastScrollY = 0;
  const handleNavScroll = () => {
    const scrollY = window.scrollY;

    if (scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    lastScrollY = scrollY;
  };

  window.addEventListener('scroll', handleNavScroll, { passive: true });

  // ── 3. ACTIVE NAV LINK HIGHLIGHTING ───────────────────────────
  // Updates the active state of nav links based on which
  // section is currently in the viewport.
  const sectionIds = Array.from(navAnchors).map(a => a.getAttribute('href').slice(1));

  const highlightObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navAnchors.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, {
    threshold: 0.3,
    rootMargin: '-80px 0px -50% 0px'
  });

  sectionIds.forEach(id => {
    const section = document.getElementById(id);
    if (section) highlightObserver.observe(section);
  });

  // ── 4. SMOOTH SCROLL FOR NAV LINKS ────────────────────────────
  // Intercepts nav link clicks for smooth scroll behavior.
  // Also closes the mobile menu if open.
  navAnchors.forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();

      const targetId = anchor.getAttribute('href').slice(1);
      const targetEl = document.getElementById(targetId);

      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth' });
      }

      // Close mobile menu
      closeMobileMenu();
    });
  });

  // ── 5. MOBILE HAMBURGER MENU ──────────────────────────────────
  const toggleMobileMenu = () => {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  };

  const closeMobileMenu = () => {
    navToggle.classList.remove('active');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  };

  navToggle.addEventListener('click', toggleMobileMenu);

  // Close menu on escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      closeMobileMenu();
    }
  });

  // Close menu on click outside
  document.addEventListener('click', (e) => {
    if (
      navLinks.classList.contains('open') &&
      !navLinks.contains(e.target) &&
      !navToggle.contains(e.target)
    ) {
      closeMobileMenu();
    }
  });

  // ── 6. HERO PARALLAX (subtle) ─────────────────────────────────
  // Adds a subtle parallax movement to the hero glow element.
  const heroGlow = document.querySelector('.hero-glow');
  if (heroGlow) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      if (scrollY < window.innerHeight) {
        heroGlow.style.transform = `translateX(-50%) translateY(${scrollY * 0.15}px)`;
      }
    }, { passive: true });
  }

  // ── 7. TYPING EFFECT FOR STATS (Optional Enhancement) ────────
  // Animates stat values counting up when they become visible.
  const statValues = document.querySelectorAll('.hero-stat-value');
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statValues.forEach(stat => {
    stat.style.opacity = '0';
    stat.style.transform = 'translateY(10px)';
    stat.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    statsObserver.observe(stat);
  });

  // ── 8. CUSTOM TICKER LOOP ───────────────────────────────────
  // Duplicates the ticker content to create a seamless infinite loop
  window.addEventListener('load', () => {
    const tickerContent = document.getElementById('tickerContent');
    if (tickerContent) {
      // Clone the entire content block for seamless looping
      const clone = tickerContent.cloneNode(true);
      // Remove the ID to avoid duplicates
      clone.removeAttribute('id');
      // Append the clone after the original
      tickerContent.parentElement.appendChild(clone);
    }
  });

  // ── 9. PROJECTS CAROUSEL LOGIC ──────────────────────────────
  const projectsContainer = document.getElementById('projectsContainer');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  const searchInput = document.getElementById('projectSearch');

  if (projectsContainer && prevBtn && nextBtn) {
    const scrollAmount = 400; // Matches approx card width + gap

    prevBtn.addEventListener('click', () => {
      projectsContainer.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    });

    nextBtn.addEventListener('click', () => {
      projectsContainer.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    });

    // Disable buttons on scroll ends
    projectsContainer.addEventListener('scroll', () => {
      const maxScroll = projectsContainer.scrollWidth - projectsContainer.clientWidth;
      prevBtn.disabled = projectsContainer.scrollLeft <= 5;
      nextBtn.disabled = projectsContainer.scrollLeft >= maxScroll - 5;
    });
  }

  // ── 10. PROJECT SEARCH LOGIC ────────────────────────────────
  if (searchInput && projectsContainer) {
    searchInput.addEventListener('input', (e) => {
      const term = e.target.value.toLowerCase();
      const cards = projectsContainer.querySelectorAll('.project-card');

      cards.forEach(card => {
        const title = card.querySelector('h3')?.innerText.toLowerCase() || '';
        const desc = card.querySelector('p')?.innerText.toLowerCase() || '';
        const tags = Array.from(card.querySelectorAll('.project-tech span'))
          .map(span => span.innerText.toLowerCase())
          .join(' ');

        if (title.includes(term) || desc.includes(term) || tags.includes(term)) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  }

  // ── 11. SUPABASE FETCH PROJECTS ────────────────────────────────
  const supabaseUrl = 'https://vuwcteptjgnmkyvmmgtw.supabase.co';
  const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ1d2N0ZXB0amdubWt5dm1tZ3R3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEzMDQxOTcsImV4cCI6MjA4Njg4MDE5N30._gcOTJp901q04T3LHrTqBNAbCzK6FGZWDfQ4LaieHfQ';

  if (window.supabase && projectsContainer) {
    const supabase = window.supabase.createClient(supabaseUrl, supabaseKey);

    async function loadProjects() {
      const { data, error } = await supabase
        .from('portfolio_projects')
        .select('*')
        .order('id', { ascending: true });

      if (error) {
        console.error('Error fetching projects:', error);
        projectsContainer.innerHTML = '<p>Error loading projects. Please try again later.</p>';
        return;
      }

      if (data && data.length > 0) {
        projectsContainer.innerHTML = ''; // clear any placeholder text
        data.forEach((proj, idx) => {
          const num = String(idx + 1).padStart(2, '0');
          const skillsHtml = proj.skills.split(',').map(s => `<span>${s.trim()}</span>`).join('');

          const cardHtml = `
            <div class="project-card">
              <span class="project-number">${proj.title}</span>
              <h3>${proj.headline}</h3>
              <div class="project-tech">
                ${skillsHtml}
              </div>
              <p>${proj.description}</p>
              <div class="project-links">
                <a href="${proj.report_url}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                    <polyline points="15 3 21 3 21 9"></polyline>
                    <line x1="10" y1="14" x2="21" y2="3"></line>
                  </svg>
                  View Interactive Report
                </a>
                <a href="${proj.github_url}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"></path>
                  </svg>
                  View Raw Model &amp; Code
                </a>
              </div>
            </div>
          `;
          projectsContainer.insertAdjacentHTML('beforeend', cardHtml);
        });
      }
    }

    loadProjects();
  }

  // ── 12. STACK COMPONENT LOGIC ────────────────────────────────
  const stackContainer = document.getElementById('aboutStack');
  if (stackContainer) {
    const cards = Array.from(stackContainer.querySelectorAll('.stack-card'));
    let autoplayInterval;
    const autoplayDelay = 3000;
    let isPaused = false;

    function renderStack() {
      cards.forEach((card, index) => {
        const reverseIndex = (cards.length - 1) - index;
        const randomRotate = card.dataset.randomRotate || (Math.random() * 10 - 5);
        if (!card.dataset.randomRotate) card.dataset.randomRotate = randomRotate;

        const rotateZ = reverseIndex * 4 + parseFloat(randomRotate);
        const scale = 1 - reverseIndex * 0.05;
        const translateY = reverseIndex * -15;

        card.style.zIndex = index;
        let x = card.dataset.x || 0;
        let y = card.dataset.y || 0;

        card.style.transform = `translate(${x}px, calc(${y}px + ${translateY}px)) scale(${scale}) rotateZ(${rotateZ}deg)`;

        // Remove transition during drag so it tracks 1:1 with mouse
        if (card.dataset.dragging === 'true') {
          card.style.transition = 'none';
        } else {
          card.style.transition = 'transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.6s ease';
        }
      });
    }

    function sendToBack(indexClicked) {
      const isTop = indexClicked === cards.length - 1;
      const card = cards.splice(indexClicked, 1)[0];

      // Add throwing animation if dragged otherwise default
      const dx = parseFloat(card.dataset.x || 0);
      const dy = parseFloat(card.dataset.y || 0);

      const xFlick = (dx !== 0) ? dx * 2 : (isTop ? 120 : -120);
      const yFlick = (dy !== 0) ? dy * 2 : -120;

      card.style.transition = 'transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.6s ease';
      card.style.transform = `translate(${xFlick}px, ${yFlick}px) rotateZ(${isTop ? 20 : -20}deg) scale(0.9)`;
      card.style.opacity = '0';

      setTimeout(() => {
        cards.unshift(card);
        card.dataset.randomRotate = Math.random() * 10 - 5;
        card.dataset.x = 0;
        card.dataset.y = 0;
        renderStack();
        card.style.opacity = '1';
      }, 300);
    }

    cards.forEach((card) => {
      let startX, startY;

      card.addEventListener('pointerdown', (e) => {
        // Only trigger on left-click (button 0) or touch
        if (e.button !== 0 && e.pointerType === 'mouse') return;

        card.dataset.dragging = 'true';
        card.setPointerCapture(e.pointerId);
        startX = e.clientX;
        startY = e.clientY;

        // Pause autoplay on interaction
        isPaused = true;
      });

      card.addEventListener('pointermove', (e) => {
        if (card.dataset.dragging === 'true') {
          const dx = e.clientX - startX;
          const dy = e.clientY - startY;
          card.dataset.x = dx;
          card.dataset.y = dy;
          renderStack();
        }
      });

      const handleUp = (e) => {
        if (card.dataset.dragging === 'true') {
          card.dataset.dragging = 'false';
          card.releasePointerCapture(e.pointerId);

          const dx = parseFloat(card.dataset.x || 0);
          const dy = parseFloat(card.dataset.y || 0);

          // If dragged past sensitivity threshold, flick it
          if (Math.abs(dx) > 100 || Math.abs(dy) > 100) {
            const currentIdx = cards.indexOf(card);
            sendToBack(currentIdx);
          } else if (Math.abs(dx) < 5 && Math.abs(dy) < 5) {
            // Treat as click if barely dragged
            const currentIdx = cards.indexOf(card);
            sendToBack(currentIdx);
          } else {
            // Snap back
            card.dataset.x = 0;
            card.dataset.y = 0;
            renderStack();
          }
          isPaused = false;
        }
      };

      card.addEventListener('pointerup', handleUp);
      card.addEventListener('pointercancel', handleUp);
    });

    renderStack();
  }

  // ── 13. INITIAL STATE ──────────────────────────────────────────
  // Run navbar check on page load (in case page is already scrolled)
  handleNavScroll();

});
