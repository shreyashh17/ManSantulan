/* ==========================================================================
   MANSANTULAN (मन संतुलन) — CALM MOTION & MICRO-INTERACTION ENGINE v2.0
   Zero dependencies • GPU-accelerated • Respects prefers-reduced-motion
   ========================================================================== */
(function () {
  "use strict";

  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn, { once: true });
    } else {
      fn();
    }
  }

  /* 1. Top Scroll Progress Hairline */
  function initScrollProgress() {
    if (prefersReduced || document.querySelector(".ms-scroll-progress")) return;
    const bar = document.createElement("div");
    bar.className = "ms-scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);

    let ticking = false;
    function update() {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const maxScroll = Math.max(doc.scrollHeight - doc.clientHeight, 1);
      const progress = Math.min(Math.max(scrollTop / maxScroll, 0), 1);
      bar.style.transform = `scaleX(${progress.toFixed(4)})`;
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  /* 2. Staggered Scroll Reveals via IntersectionObserver */
  function initScrollReveals() {
    // Automatically add subtle reveal + stagger to common grids
    const gridSelectors = [
      ".steps-grid",
      ".insights-grid",
      ".wellness-grid",
      ".resources-grid",
      ".helplines-grid",
      ".dash-stats-grid",
      ".features-grid",
    ];

    gridSelectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((grid) => {
        Array.from(grid.children).forEach((child, idx) => {
          if (
            !child.classList.contains("reveal-on-scroll") &&
            !child.classList.contains("ms-reveal")
          ) {
            child.classList.add("ms-reveal");
            child.style.setProperty("--ms-delay", `${Math.min(idx * 75, 450)}ms`);
          }
        });
      });
    });

    const targets = document.querySelectorAll(".reveal-on-scroll, .ms-reveal");
    if (!targets.length) return;

    if (prefersReduced || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -36px 0px" }
    );

    targets.forEach((el) => observer.observe(el));

    // Safety fallback: ensure elements already in view above fold show immediately
    window.requestAnimationFrame(() => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.95 && rect.bottom > 0) {
          el.classList.add("is-revealed");
          observer.unobserve(el);
        }
      });
    });
  }

  /* 3. Subtle Cursor Spotlight Glow on Cards */
  function initCardSpotlights() {
    if (prefersReduced || window.matchMedia("(pointer: coarse)").matches) return;

    const cardSelectors = [
      ".card",
      ".hero-stat-card",
      ".step-card",
      ".insight-card",
      ".wellness-card",
      ".resource-card",
      ".helpline-card",
      ".card-hover-lift",
    ].join(", ");

    document.querySelectorAll(cardSelectors).forEach((card) => {
      card.classList.add("ms-spotlight");
      card.addEventListener(
        "pointermove",
        (e) => {
          const rect = card.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;
          card.style.setProperty("--mx", `${x.toFixed(1)}%`);
          card.style.setProperty("--my", `${y.toFixed(1)}%`);
        },
        { passive: true }
      );
    });
  }

  /* 4. Tactile Click Ripple on Buttons & Pills */
  function initRipples() {
    if (prefersReduced) return;

    const rippleSelector =
      ".btn, .btn-hero-primary, .btn-hero-secondary, .nav-auth-btn, .pill-btn, .soundscape-btn";

    document.addEventListener("pointerdown", (e) => {
      const target = e.target.closest(rippleSelector);
      if (!target || target.disabled) return;

      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;

      const ripple = document.createElement("span");
      ripple.className = "ms-ripple";
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;

      target.appendChild(ripple);
      ripple.addEventListener("animationend", () => ripple.remove(), {
        once: true,
      });
    });
  }

  /* 5. Smooth Stat Counter Animation (e.g. 5,000+, 12, 100%) */
  function initStatCounters() {
    if (prefersReduced || !("IntersectionObserver" in window)) return;

    const stats = document.querySelectorAll(".hero-stat-num");
    if (!stats.length) return;

    function animateStat(el) {
      const raw = (el.textContent || "").trim();
      // Skip compound values like "24/7"
      if (raw.includes("/")) return;
      const match = raw.match(/^([\d,]+)(.*)$/);
      if (!match) return;

      const target = parseInt(match[1].replace(/,/g, ""), 10);
      const suffix = match[2] || "";
      if (isNaN(target) || target <= 0) return;

      const duration = 1100;
      const start = performance.now();

      function frame(now) {
        const elapsed = now - start;
        const t = Math.min(elapsed / duration, 1);
        // easeOutQuart
        const eased = 1 - Math.pow(1 - t, 4);
        const current = Math.round(target * eased);
        el.textContent = `${current.toLocaleString("en-US")}${suffix}`;
        if (t < 1) {
          window.requestAnimationFrame(frame);
        } else {
          el.textContent = raw;
        }
      }
      window.requestAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateStat(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );

    stats.forEach((el) => observer.observe(el));
  }

  /* 6. Gentle Scroll Parallax for Hero Floating Badges */
  function initHeroParallax() {
    if (prefersReduced) return;
    const badges = document.querySelectorAll(".hero-floating-badge");
    if (!badges.length) return;

    let ticking = false;
    function update() {
      const y = window.scrollY || 0;
      if (y < 900) {
        badges.forEach((badge, i) => {
          const factor = i % 2 === 0 ? -0.06 : 0.05;
          badge.style.transform = `translate3d(0, ${(y * factor).toFixed(1)}px, 0)`;
        });
      }
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
  }

  ready(() => {
    initScrollProgress();
    initScrollReveals();
    initCardSpotlights();
    initRipples();
    initStatCounters();
    initHeroParallax();
  });
})();
