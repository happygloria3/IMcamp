(function () {
  "use strict";

  const STORAGE_KEY = "portfolio-theme";

  const header = document.querySelector(".site-header");
  const navToggle = document.getElementById("nav-toggle");
  const siteNav = document.getElementById("site-nav");
  const themeToggle = document.getElementById("theme-toggle");
  const yearEl = document.getElementById("year");

  /* =========================
     Theme
  ========================= */

  function getStoredTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  function setStoredTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (error) {
      console.warn("無法儲存網站主題。");
    }
  }

  function applyTheme(theme) {
    const root = document.documentElement;

    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }

    if (themeToggle) {
      const isDark = theme === "dark";

      themeToggle.setAttribute(
        "aria-label",
        isDark ? "切換為淺色主題" : "切換為深色主題"
      );

      themeToggle.setAttribute(
        "title",
        isDark ? "切換為淺色主題" : "切換為深色主題"
      );
    }
  }

  function initTheme() {
    const storedTheme = getStoredTheme();

    /*
      沒有儲存過主題時，預設使用淺色模式。
      淺色模式的背景是 CSS 裡的 #eee2df。
    */
    const initialTheme =
      storedTheme === "dark" || storedTheme === "light"
        ? storedTheme
        : "light";

    applyTheme(initialTheme);
  }

  function toggleTheme() {
    const isDark =
      document.documentElement.getAttribute("data-theme") === "dark";

    const nextTheme = isDark ? "light" : "dark";

    applyTheme(nextTheme);
    setStoredTheme(nextTheme);
  }

  /* =========================
     Mobile navigation
  ========================= */

  function closeNav() {
    if (!header || !navToggle) {
      return;
    }

    header.classList.remove("is-open");

    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "開啟選單");
  }

  function openNav() {
    if (!header || !navToggle) {
      return;
    }

    header.classList.add("is-open");

    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", "關閉選單");
  }

  function toggleNav() {
    if (!header || !navToggle) {
      return;
    }

    const isOpen = header.classList.contains("is-open");

    if (isOpen) {
      closeNav();
    } else {
      openNav();
    }
  }

  function initNavToggle() {
    if (!navToggle || !header) {
      return;
    }

    navToggle.addEventListener("click", toggleNav);

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeNav();
      }
    });

    document.addEventListener("click", function (event) {
      if (!header.classList.contains("is-open")) {
        return;
      }

      const clickedInsideHeader = header.contains(event.target);

      if (!clickedInsideHeader) {
        closeNav();
      }
    });

    window.addEventListener("resize", function () {
      const isDesktop = window.matchMedia("(min-width: 768px)").matches;

      if (isDesktop) {
        closeNav();
      }
    });
  }

  /* =========================
     Smooth scroll
  ========================= */

  function initSmoothScroll() {
    const links = document.querySelectorAll(
      'a[href^="#"]:not(.skip-link)'
    );

    links.forEach(function (link) {
      link.addEventListener("click", function (event) {
        const targetId = link.getAttribute("href");

        if (!targetId || targetId === "#") {
          return;
        }

        const target = document.querySelector(targetId);

        if (!target) {
          return;
        }

        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

        closeNav();

        if (history.replaceState) {
          history.replaceState(null, "", targetId);
        }
      });
    });
  }

  /* =========================
     Reveal animation
  ========================= */

  function initReveal() {
    const revealElements = document.querySelectorAll(".reveal");

    if (!revealElements.length) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealElements.forEach(function (element) {
        element.classList.add("is-visible");
      });

      return;
    }

    const observer = new IntersectionObserver(
      function (entries, currentObserver) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        });
      },
      {
        root: null,
        rootMargin: "0px 0px -8% 0px",
        threshold: 0.1
      }
    );

    revealElements.forEach(function (element) {
      observer.observe(element);
    });
  }

  /* =========================
     Footer year
  ========================= */

  function initYear() {
    if (!yearEl) {
      return;
    }

    yearEl.textContent = String(new Date().getFullYear());
  }

  /* =========================
     Header scroll effect
  ========================= */

  function initHeaderScroll() {
    if (!header) {
      return;
    }

    function updateHeader() {
      const hasScrolled = window.scrollY > 24;

      header.classList.toggle("is-scrolled", hasScrolled);
    }

    updateHeader();

    window.addEventListener("scroll", updateHeader, {
      passive: true
    });
  }

  /* =========================
     Active navigation link
  ========================= */

  function initActiveNavigation() {
    const sections = document.querySelectorAll("main section[id]");
    const navigationLinks = document.querySelectorAll(
      '.site-nav a[href^="#"]'
    );

    if (
      !sections.length ||
      !navigationLinks.length ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            return;
          }

          const activeSectionId = entry.target.id;

          navigationLinks.forEach(function (link) {
            const linkTarget = link.getAttribute("href");
            const isActive = linkTarget === `#${activeSectionId}`;

            link.classList.toggle("is-active", isActive);

            if (isActive) {
              link.setAttribute("aria-current", "page");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      {
        root: null,
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  /* =========================
     Initialize
  ========================= */

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();

    if (themeToggle) {
      themeToggle.addEventListener("click", toggleTheme);
    }

    initNavToggle();
    initSmoothScroll();
    initReveal();
    initYear();
    initHeaderScroll();
    initActiveNavigation();
  });
})();