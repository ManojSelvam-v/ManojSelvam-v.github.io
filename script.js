/* ============================================================
   SCRIPT.JS — Manoj Selvam V Portfolio
   Vanilla JavaScript — no frameworks
============================================================ */

/* ============================================================
   UTILITIES
============================================================ */
function qs(selector, ctx) { return (ctx || document).querySelector(selector); }
function qsa(selector, ctx) { return Array.from((ctx || document).querySelectorAll(selector)); }

  /* ============================================================
     FOOTER YEAR
  ============================================================ */
  var yearEl = qs('#footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ============================================================
     NAVBAR — scroll state
  ============================================================ */
  var navbar = qs('#navbar');

  function updateNavbar() {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', updateNavbar, { passive: true });
  updateNavbar();

  /* ============================================================
     HAMBURGER / MOBILE NAV
  ============================================================ */
  var hamburger = qs('#hamburger');
  var navLinks  = qs('#nav-links');
  var overlay   = qs('#nav-overlay');

  function openNav() {
    navLinks.classList.add('open');
    overlay.classList.add('visible');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeNav() {
    navLinks.classList.remove('open');
    overlay.classList.remove('visible');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (hamburger) {
    hamburger.addEventListener('click', function () {
      navLinks.classList.contains('open') ? closeNav() : openNav();
    });
  }

  if (overlay) {
    overlay.addEventListener('click', closeNav);
  }

  // Close mobile nav on link click
  qsa('.nav-link').forEach(function (link) {
    link.addEventListener('click', function () {
      if (navLinks.classList.contains('open')) closeNav();
    });
  });

  // Close on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) closeNav();
  });

  /* ============================================================
     ACTIVE SECTION HIGHLIGHTING (IntersectionObserver)
  ============================================================ */
  var sections = qsa('section[id]');
  var navLinkEls = qsa('.nav-link[data-section]');

  function setActiveLink(id) {
    navLinkEls.forEach(function (link) {
      if (link.dataset.section === id) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  if ('IntersectionObserver' in window && sections.length) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    }, {
      rootMargin: '-40% 0px -50% 0px',
      threshold: 0
    });

    sections.forEach(function (s) { sectionObserver.observe(s); });
  }

  /* ============================================================
     REVEAL ANIMATIONS (IntersectionObserver)
  ============================================================ */
  var revealEls = qsa('.reveal');

  if ('IntersectionObserver' in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -60px 0px',
      threshold: 0.08
    });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    // Fallback — show everything immediately
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ============================================================
     COUNTER ANIMATIONS
  ============================================================ */
  function animateCounter(el, target, duration) {
    var start = 0;
    var startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.floor(eased * target);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target + '+';
      }
    }

    requestAnimationFrame(step);
  }

  var counterEls = qsa('[data-count]');

  if ('IntersectionObserver' in window && counterEls.length) {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          var target = parseInt(el.dataset.count, 10);
          animateCounter(el, target, 1400);
          counterObserver.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    counterEls.forEach(function (el) { counterObserver.observe(el); });
  }

  /* ============================================================
     SMOOTH SCROLL for anchor links
     (Supplement native scroll-behavior for Safari & older browsers)
  ============================================================ */
  qsa('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      var targetEl = qs(targetId);
      if (!targetEl) return;

      e.preventDefault();

      var navHeight = navbar ? navbar.offsetHeight : 0;
      var top = targetEl.getBoundingClientRect().top + window.pageYOffset - navHeight;

      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

  /* ============================================================
     SAP CHIP HOVER — stagger in on panel reveal
  ============================================================ */
  var sapPanels = qsa('.sap-panel');

  if ('IntersectionObserver' in window && sapPanels.length) {
    var sapObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var chips = qsa('.sap-chip', entry.target);
          chips.forEach(function (chip, i) {
            chip.style.transitionDelay = (i * 40) + 'ms';
            chip.style.opacity = '1';
            chip.style.transform = 'translateY(0)';
          });
          sapObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    sapPanels.forEach(function (panel) {
      var chips = qsa('.sap-chip', panel);
      chips.forEach(function (chip) {
        chip.style.opacity = '0';
        chip.style.transform = 'translateY(8px)';
        chip.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      });
      sapObserver.observe(panel);
    });
  }

  /* ============================================================
     TIMELINE — progressive reveal
  ============================================================ */
  var timelineItems = qsa('.timeline-item');

  if ('IntersectionObserver' in window && timelineItems.length) {
    var timelineObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          timelineObserver.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -80px 0px',
      threshold: 0.1
    });

    timelineItems.forEach(function (item) { timelineObserver.observe(item); });
  }

  /* ============================================================
     EXPERTISE CARD — subtle parallax tilt on hover (desktop)
  ============================================================ */
  var expertiseCards = qsa('.expertise-card');

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    expertiseCards.forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        var cx = rect.width / 2;
        var cy = rect.height / 2;
        var rotX = ((y - cy) / cy) * -4;
        var rotY = ((x - cx) / cx) * 4;
        card.style.transform = 'translateY(-6px) perspective(600px) rotateX(' + rotX + 'deg) rotateY(' + rotY + 'deg)';
      });

      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
      });
    });
  }

  /* ============================================================
     SNAPSHOT CARD — stagger animation
  ============================================================ */
  var snapshotCards = qsa('.snapshot-card');

  if ('IntersectionObserver' in window && snapshotCards.length) {
    var snapObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var index = snapshotCards.indexOf(entry.target);
          setTimeout(function () {
            entry.target.classList.add('visible');
          }, index * 80);
          snapObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    snapshotCards.forEach(function (card) { snapObserver.observe(card); });
  }

  /* ============================================================
     NETWORK SVG — entrance animation
  ============================================================ */
  var networkSvg = qs('.network-svg');
  if (networkSvg) {
    var lines = qsa('line', networkSvg);
    lines.forEach(function (line, i) {
      line.style.opacity = '0';
      line.style.transition = 'opacity 0.6s ease ' + (0.3 + i * 0.1) + 's';
      setTimeout(function () { line.style.opacity = '1'; }, 600 + i * 100);
    });
  }

  /* ============================================================
     DOWNLOAD RESUME — placeholder handler
     Replace href once resume file is available
  ============================================================ */
  var resumeBtn = qs('a[aria-label="Download Manoj Selvam\'s resume"]');
  if (resumeBtn) {
    resumeBtn.addEventListener('click', function (e) {
      var href = resumeBtn.getAttribute('href');
      if (!href || href === '#') {
        e.preventDefault();
        var original = resumeBtn.textContent;
        resumeBtn.textContent = 'Resume coming soon';
        resumeBtn.style.pointerEvents = 'none';
        setTimeout(function () {
          resumeBtn.textContent = original;
          resumeBtn.style.pointerEvents = '';
        }, 2000);
      }
    });
  }

  /* ============================================================
     PERFORMANCE — lazy-load below-fold sections
     (Adds visibility class for CSS transitions on non-critical
     sections once the page has fully loaded)
  ============================================================ */
  window.addEventListener('load', function () {
    // Trigger any remaining reveals that may be in view after load
    var notYetVisible = qsa('.reveal:not(.visible)');
    if ('IntersectionObserver' in window) return; // handled by observer

    notYetVisible.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 100) {
        el.classList.add('visible');
      }
    });
  });


