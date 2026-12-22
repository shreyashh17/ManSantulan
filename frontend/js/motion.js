/* ==========================================================================
   MANSANTULAN (मन संतुलन) — CALM MOTION & MICRO-INTERACTION ENGINE v2.1
   Zero dependencies • GPU-accelerated • Always smooth & alive
   ========================================================================== */
(function () {
  "use strict";

  const isUserReduced = () =>
    document.documentElement.getAttribute("data-motion") === "reduced";

  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn, { once: true });
    } else {
      fn();
    }
  }

  /* 1. Top Scroll Progress Hairline */
  function initScrollProgress() {
    if (isUserReduced() || document.querySelector(".ms-scroll-progress")) return;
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

  /* 2. Soft Ambient Floating Orbs in Hero & Subpage Headers */
  function initAmbientOrbs() {
    if (isUserReduced()) return;
    const hosts = document.querySelectorAll(".hero, .subpage-header");
    hosts.forEach((host) => {
      if (host.querySelector(".ms-orb-layer")) return;
      const computed = window.getComputedStyle(host);
      if (computed.position === "static") {
        host.style.position = "relative";
      }

      const layer = document.createElement("div");
      layer.className = "ms-orb-layer";
      layer.setAttribute("aria-hidden", "true");

      const orbs = [
        { size: 18, top: "18%", left: "12%", color: "rgba(127, 182, 158, 0.42)", dx: "28px", dy: "-32px", dur: "9s", delay: "0s" },
        { size: 28, top: "26%", left: "84%", color: "rgba(185, 167, 232, 0.36)", dx: "-24px", dy: "-28px", dur: "12s", delay: "1.2s" },
        { size: 14, top: "68%", left: "16%", color: "rgba(142, 197, 232, 0.46)", dx: "20px", dy: "-26px", dur: "10.5s", delay: "0.6s" },
        { size: 22, top: "64%", left: "78%", color: "rgba(127, 182, 158, 0.34)", dx: "-26px", dy: "-30px", dur: "11s", delay: "2s" },
        { size: 12, top: "42%", left: "91%", color: "rgba(242, 163, 140, 0.38)", dx: "-18px", dy: "22px", dur: "8.5s", delay: "0.9s" },
        { size: 16, top: "78%", left: "48%", color: "rgba(185, 167, 232, 0.34)", dx: "22px", dy: "-24px", dur: "13s", delay: "1.6s" },
      ];

      orbs.forEach((o) => {
        const el = document.createElement("span");
        el.className = "ms-orb";
        el.style.width = `${o.size}px`;
        el.style.height = `${o.size}px`;
        el.style.top = o.top;
        el.style.left = o.left;
        el.style.background = o.color;
        el.style.setProperty("--dx", o.dx);
        el.style.setProperty("--dy", o.dy);
        el.style.setProperty("--dur", o.dur);
        el.style.setProperty("--delay", o.delay);
        layer.appendChild(el);
      });

      host.insertBefore(layer, host.firstChild);
    });
  }

  /* 3. Staggered Scroll Reveals via IntersectionObserver */
  function initScrollReveals() {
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
            child.style.setProperty("--ms-delay", `${Math.min(idx * 80, 480)}ms`);
          }
        });
      });
    });

    const targets = document.querySelectorAll(".reveal-on-scroll, .ms-reveal");
    if (!targets.length) return;

    if (isUserReduced() || !("IntersectionObserver" in window)) {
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
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    targets.forEach((el) => observer.observe(el));

    // Reveal elements already visible in viewport
    window.requestAnimationFrame(() => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.96 && rect.bottom > 0) {
          el.classList.add("is-revealed");
          observer.unobserve(el);
        }
      });
    });
  }

  /* 4. Cursor Spotlight + Subtle 3D Tilt on Cards */
  function initCardSpotlights() {
    if (isUserReduced() || window.matchMedia("(pointer: coarse)").matches) return;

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
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;
          card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
          card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
        },
        { passive: true }
      );
    });
  }

  /* 5. Tactile Click Ripple on Buttons & Pills */
  function initRipples() {
    if (isUserReduced()) return;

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

  /* 6. Animated Stat Counters (e.g. 5,000+, 12, 100%) */
  function initStatCounters() {
    if (isUserReduced() || !("IntersectionObserver" in window)) return;

    const stats = document.querySelectorAll(".hero-stat-num");
    if (!stats.length) return;

    function animateStat(el) {
      const raw = (el.textContent || "").trim();
      if (raw.includes("/")) return;
      const match = raw.match(/^([\d,]+)(.*)$/);
      if (!match) return;

      const target = parseInt(match[1].replace(/,/g, ""), 10);
      const suffix = match[2] || "";
      if (isNaN(target) || target <= 0) return;

      const duration = 1200;
      const start = performance.now();

      function frame(now) {
        const elapsed = now - start;
        const t = Math.min(elapsed / duration, 1);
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
      { threshold: 0.3 }
    );

    stats.forEach((el) => observer.observe(el));
  }

  /* 7. Gentle Scroll Parallax for Hero Floating Badges */
  function initHeroParallax() {
    if (isUserReduced()) return;
    const badges = document.querySelectorAll(".hero-floating-badge");
    if (!badges.length) return;

    let ticking = false;
    function update() {
      const y = window.scrollY || 0;
      if (y < 900) {
        badges.forEach((badge, i) => {
          const factor = i % 2 === 0 ? -0.07 : 0.06;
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
    initAmbientOrbs();
    initScrollReveals();
    initCardSpotlights();
    initRipples();
    initStatCounters();
    initHeroParallax();
  });
})();
