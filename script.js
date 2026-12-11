/**
 * Interactive Portfolio Effects & Animations
 */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ------------------------------------------------------------------------
  // 1. Theme Toggle (Dark / Light)
  // ------------------------------------------------------------------------
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeIcon) {
      themeIcon.textContent = theme === 'dark' ? 'Light' : 'Dark';
    }
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch (_) {
      // Ignore storage restrictions
    }
  }

  let savedTheme = 'dark';
  try {
    savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
  } catch (_) {
    savedTheme = 'dark';
  }
  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  }

  // ------------------------------------------------------------------------
  // 2. Print / PDF Action & Mobile Navigation
  // ------------------------------------------------------------------------
  const printBtn = document.getElementById('printResumeBtn');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');
  const navItems = Array.from(document.querySelectorAll('.nav-link'));

  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    navItems.forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('is-open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ------------------------------------------------------------------------
  // 3. Scroll Progress Bar & Active Section Highlight
  // ------------------------------------------------------------------------
  const scrollProgress = document.getElementById('scrollProgress');
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  function updateScrollState() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      scrollProgress.style.width = `${pct}%`;
    }

    let currentId = '';
    const offset = 130;
    sections.forEach((sec) => {
      if (scrollTop >= sec.offsetTop - offset) {
        currentId = sec.id;
      }
    });

    navItems.forEach((link) => {
      const target = link.getAttribute('href')?.replace('#', '');
      link.classList.toggle('active', target === currentId);
    });
  }

  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();

  // ------------------------------------------------------------------------
  // 4. Typing Role Rotator
  // ------------------------------------------------------------------------
  const typedRoleEl = document.getElementById('typedRole');
  const roles = [
    'Aspiring Software Developer',
    'Full Stack Developer',
    'AI & RAG Solution Builder',
  ];

  if (typedRoleEl && !prefersReducedMotion) {
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let isDeleting = false;

    function typeLoop() {
      const currentRole = roles[roleIdx];
      if (!isDeleting) {
        charIdx++;
        typedRoleEl.textContent = currentRole.slice(0, charIdx);
        if (charIdx === currentRole.length) {
          isDeleting = true;
          setTimeout(typeLoop, 1800);
          return;
        }
        setTimeout(typeLoop, 65);
      } else {
        charIdx--;
        typedRoleEl.textContent = currentRole.slice(0, charIdx);
        if (charIdx === 0) {
          isDeleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(typeLoop, 350);
          return;
        }
        setTimeout(typeLoop, 38);
      }
    }

    setTimeout(() => {
      isDeleting = true;
      typeLoop();
    }, 1600);
  }

  // ------------------------------------------------------------------------
  // 5. Scroll Reveal & Stat Counter Animation
  // ------------------------------------------------------------------------
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  const statEls = Array.from(document.querySelectorAll('.stat-value[data-target]'));
  let statsAnimated = false;

  function animateStats() {
    if (statsAnimated) return;
    statsAnimated = true;

    statEls.forEach((el) => {
      const target = parseFloat(el.dataset.target || '0');
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const suffix = el.dataset.suffix || '';
      const duration = 1100;
      const startTime = performance.now();

      function tick(now) {
        const elapsed = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - elapsed, 3);
        const current = target * eased;
        el.textContent = `${current.toFixed(decimals)}${elapsed === 1 ? suffix : ''}`;
        if (elapsed < 1) {
          requestAnimationFrame(tick);
        }
      }

      if (!prefersReducedMotion) {
        requestAnimationFrame(tick);
      }
    });
  }

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            if (entry.target.classList.contains('hero-card-wrap')) {
              animateStats();
            }
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    revealEls.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min((idx % 4) * 70, 210)}ms`;
      observer.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // ------------------------------------------------------------------------
  // 6. Cursor Spotlight & 3D Card Tilt (Desktop Pointer)
  // ------------------------------------------------------------------------
  const cursorGlow = document.getElementById('cursorGlow');
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  if (cursorGlow && isFinePointer && !prefersReducedMotion) {
    window.addEventListener(
      'mousemove',
      (e) => {
        cursorGlow.style.opacity = '1';
        cursorGlow.style.left = `${e.clientX}px`;
        cursorGlow.style.top = `${e.clientY}px`;
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      cursorGlow.style.opacity = '0';
    });
  }

  if (isFinePointer && !prefersReducedMotion) {
    const tiltCards = document.querySelectorAll('.tilt-card');
    tiltCards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-4px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // ------------------------------------------------------------------------
  // 7. Interactive Skill Category Filters
  // ------------------------------------------------------------------------
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const skillCards = Array.from(document.querySelectorAll('.skill-card'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });

      skillCards.forEach((card) => {
        const matches = selected === 'all' || card.dataset.category === selected;
        card.classList.toggle('is-hidden', !matches);
      });
    });
  });

  // ------------------------------------------------------------------------
  // 8. Project Detail Modal
  // ------------------------------------------------------------------------
  const projectData = {
    invoice: {
      badge: 'MERN Stack • OCR',
      title: 'Invoice Marketplace',
      bullets: [
        'Developed a MERN-stack invoice marketplace connecting businesses, investors, and buyers.',
        'Integrated OCR-based invoice extraction using Tesseract.js.',
        'Implemented authentication and invoice management.',
      ],
      tags: ['MongoDB', 'Express.js', 'React', 'Node.js', 'Tesseract.js'],
    },
    roadsafety: {
      badge: '3rd Place • IIT Madras BIMSTEC Hackathon',
      title: 'AI Road Safety Chatbot',
      bullets: [
        'Developed an AI-powered road safety chatbot using RAG.',
        'Integrated web search and LLM-based response evaluation.',
        'Implemented SOS and document vault features.',
        'Secured 3rd place and ₹20,000 prize at the IIT Madras BIMSTEC AI Road Safety Hackathon.',
      ],
      tags: ['RAG', 'LLM Evaluation', 'Web Search', 'SOS Feature', 'Document Vault'],
    },
    fruitscanner: {
      badge: 'Machine Learning • Multimodal AI',
      title: 'FruitScanner',
      bullets: [
        'Developed an AI-based fruit freshness detection system.',
        'Used image classification and acoustic analysis.',
        'Classified fruit conditions using machine learning.',
      ],
      tags: ['Machine Learning', 'Image Classification', 'Acoustic Analysis'],
    },
  };

  const modal = document.getElementById('projectModal');
  const modalBadge = document.getElementById('modalBadge');
  const modalTitle = document.getElementById('modalTitle');
  const modalBullets = document.getElementById('modalBullets');
  const modalTags = document.getElementById('modalTags');
  const closeModalBtn = document.getElementById('closeModalBtn');

  function openProjectModal(projectId) {
    const data = projectData[projectId];
    if (!data || !modal) return;

    modalBadge.textContent = data.badge;
    modalTitle.textContent = data.title;
    modalBullets.innerHTML = data.bullets.map((item) => `<li>${item}</li>`).join('');
    modalTags.innerHTML = data.tags.map((tag) => `<span class="tech-pill">${tag}</span>`).join('');

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeProjectModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.project-more-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openProjectModal(btn.dataset.projectId);
    });
  });

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', closeProjectModal);
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeProjectModal();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal?.classList.contains('is-open')) {
      closeProjectModal();
    }
  });

  // ------------------------------------------------------------------------
  // 9. Ambient Interactive Particle Constellation Canvas
  // ------------------------------------------------------------------------
  const canvas = document.getElementById('particleCanvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];
    const pointer = { x: null, y: null };

    function resizeCanvas() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      const count = Math.min(55, Math.max(22, Math.floor((width * height) / 28000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 1.8 + 1,
      }));
    }

    if (isFinePointer) {
      window.addEventListener(
        'mousemove',
        (e) => {
          pointer.x = e.clientX;
          pointer.y = e.clientY;
        },
        { passive: true }
      );
      window.addEventListener('mouseleave', () => {
        pointer.x = null;
        pointer.y = null;
      });
    }

    function drawFrame() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      const isLight = root.getAttribute('data-theme') === 'light';
      const dotColor = isLight ? 'rgba(29, 78, 216, 0.35)' : 'rgba(56, 189, 248, 0.45)';
      const lineBase = isLight ? '29, 78, 216' : '56, 189, 248';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${lineBase}, ${((1 - dist / 130) * 0.16).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        if (pointer.x !== null && pointer.y !== null) {
          const pdx = p.x - pointer.x;
          const pdy = p.y - pointer.y;
          const pDist = Math.hypot(pdx, pdy);
          if (pDist < 150) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(${lineBase}, ${((1 - pDist / 150) * 0.24).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(drawFrame);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    requestAnimationFrame(drawFrame);
  }
})();
