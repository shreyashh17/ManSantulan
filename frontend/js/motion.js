/* ==========================================================================
   MANSANTULAN (मन संतुलन) — SILKY CALM MOTION ENGINE v2.2
   Lerp-smoothed scroll progress, parallax & spotlights • 60/120fps native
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

  /* Shared single requestAnimationFrame loop for buttery lerp motion */
  function initSmoothScrollEffects() {
    if (isUserReduced()) return;

    // 1. Scroll progress bar
    let bar = document.querySelector(".ms-scroll-progress");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "ms-scroll-progress";
      bar.setAttribute("aria-hidden", "true");
      document.body.appendChild(bar);
    }

    // 2. Hero floating badges for gentle parallax
    const badges = Array.from(document.querySelectorAll(".hero-floating-badge"));

    let currentProgress = 0;
    let targetProgress = 0;
    let currentY = window.scrollY || 0;
    let targetY = currentY;
    let rafId = null;

    function computeTargets() {
      const doc = document.documentElement;
      targetY = window.scrollY || doc.scrollTop;
      const maxScroll = Math.max(doc.scrollHeight - doc.clientHeight, 1);
      targetProgress = Math.min(Math.max(targetY / maxScroll, 0), 1);
    }

    function step() {
      const lerp = 0.1;
      currentProgress += (targetProgress - currentProgress) * lerp;
      currentY += (targetY - currentY) * lerp;

      bar.style.transform = `scale3d(${currentProgress.toFixed(4)}, 1, 1)`;

      if (badges.length && currentY < 1000) {
        badges.forEach((badge, i) => {
          const factor = i % 2 === 0 ? -0.055 : 0.045;
          badge.style.transform = `translate3d(0, ${(currentY * factor).toFixed(2)}px, 0)`;
        });
      }

      const settled =
        Math.abs(targetProgress - currentProgress) < 0.0005 &&
        Math.abs(targetY - currentY) < 0.25;

      if (!settled) {
        rafId = window.requestAnimationFrame(step);
      } else {
        rafId = null;
      }
    }

    function onScroll() {
      computeTargets();
      if (!rafId) {
        rafId = window.requestAnimationFrame(step);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    computeTargets();
    step();
  }

  /* Soft zero-blur radial orbs in Hero & Subpage Headers */
  function initAmbientOrbs() {
    if (isUserReduced()) return;
    document.querySelectorAll(".hero, .subpage-header").forEach((host) => {
      if (host.querySelector(".ms-orb-layer")) return;
      if (window.getComputedStyle(host).position === "static") {
        host.style.position = "relative";
      }

      const layer = document.createElement("div");
      layer.className = "ms-orb-layer";
      layer.setAttribute("aria-hidden", "true");

      const orbs = [
        { size: 90, top: "14%", left: "10%", rgb: "127, 182, 158", a: 0.28, dx: "26px", dy: "-22px", dur: "14s", delay: "0s" },
        { size: 120, top: "20%", left: "80%", rgb: "185, 167, 232", a: 0.24, dx: "-22px", dy: "-20px", dur: "17s", delay: "1.4s" },
        { size: 70, top: "64%", left: "14%", rgb: "142, 197, 232", a: 0.3, dx: "18px", dy: "-20px", dur: "15s", delay: "0.8s" },
        { size: 100, top: "58%", left: "74%", rgb: "127, 182, 158", a: 0.22, dx: "-20px", dy: "-24px", dur: "16s", delay: "2.2s" },
        { size: 64, top: "40%", left: "88%", rgb: "242, 163, 140", a: 0.24, dx: "-16px", dy: "18px", dur: "13s", delay: "1.1s" },
        { size: 80, top: "74%", left: "46%", rgb: "185, 167, 232", a: 0.22, dx: "20px", dy: "-18px", dur: "18s", delay: "1.8s" },
      ];

      orbs.forEach((o) => {
        const el = document.createElement("span");
        el.className = "ms-orb";
        el.style.width = `${o.size}px`;
        el.style.height = `${o.size}px`;
        el.style.top = o.top;
        el.style.left = o.left;
        el.style.background = `radial-gradient(circle, rgba(${o.rgb}, ${o.a}) 0%, rgba(${o.rgb}, 0) 70%)`;
        el.style.setProperty("--dx", o.dx);
        el.style.setProperty("--dy", o.dy);
        el.style.setProperty("--dur", o.dur);
        el.style.setProperty("--delay", o.delay);
        layer.appendChild(el);
      });

      host.insertBefore(layer, host.firstChild);
    });
  }

  /* Staggered Scroll Reveals */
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
            child.style.setProperty("--ms-delay", `${Math.min(idx * 70, 420)}ms`);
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
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    targets.forEach((el) => observer.observe(el));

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

  /* Lerp-smoothed Cursor Spotlight on Cards */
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
      let cx = 50, cy = 50, tx = 50, ty = 50, raf = null;

      function tick() {
        cx += (tx - cx) * 0.14;
        cy += (ty - cy) * 0.14;
        card.style.setProperty("--mx", `${cx.toFixed(2)}%`);
        card.style.setProperty("--my", `${cy.toFixed(2)}%`);
        if (Math.abs(tx - cx) > 0.08 || Math.abs(ty - cy) > 0.08) {
          raf = window.requestAnimationFrame(tick);
        } else {
          raf = null;
        }
      }

      card.addEventListener(
        "pointermove",
        (e) => {
          const rect = card.getBoundingClientRect();
          tx = ((e.clientX - rect.left) / rect.width) * 100;
          ty = ((e.clientY - rect.top) / rect.height) * 100;
          if (!raf) raf = window.requestAnimationFrame(tick);
        },
        { passive: true }
      );
    });
  }

  /* Soft Click Ripple */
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

  /* Smooth Stat Counters */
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

      const duration = 1400;
      const start = performance.now();

      function frame(now) {
        const t = Math.min((now - start) / duration, 1);
        // easeOutQuint for extra soft finish
        const eased = 1 - Math.pow(1 - t, 5);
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

  ready(() => {
    initSmoothScrollEffects();
    initAmbientOrbs();
    initScrollReveals();
    initCardSpotlights();
    initRipples();
    initStatCounters();
  });
})();
