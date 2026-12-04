/**
 * OOMBAM FANSITE
 * ------------------------------------------------
 * Developed by: ObsocPH x Ben10 Admins
 * Developer / Maintainer: B9
 * Community: OomBam Society Philippines (OBSocPH)
 *
 * Independent, fan-made archive dedicated to
 * celebrating Oom Eisaya and Bam Saralee.
 *
 * © 2026 OomBam Fansite Contributors
 * ------------------------------------------------
 */

"use strict";

(() => {
  const body = document.body;
  const root = document.documentElement;

  const siteHeader = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  const themeToggle = document.getElementById("themeToggle");

  const searchToggle = document.getElementById("siteSearchToggle");
  const siteSearch = document.getElementById("siteSearch");
  const searchInput = document.getElementById("siteSearchInput");
  const searchForm = document.getElementById("siteSearchForm");
  const searchStatus = document.getElementById("siteSearchStatus");
  const searchResults = document.getElementById("siteSearchResults");
  const themeGlyph = themeToggle?.querySelector(".ob-theme-glyph");

  const DESKTOP_BREAKPOINT = 1100;
  const THEME_KEY = "oombam-theme";

  /* -----------------------------------------------------
     Helpers
  ----------------------------------------------------- */
  const normalizedPath = (pathname) => pathname
    .replace(/\\/g, "/")
    .replace(/\/index\.html$/i, "/");

  const samePage = (href) => {
    try {
      const target = new URL(href, window.location.href);
      return target.origin === window.location.origin &&
        normalizedPath(target.pathname) === normalizedPath(window.location.pathname);
    } catch (_) {
      return false;
    }
  };

  const isCurrentSubmenuHref = (href) => {
    if (!href) return false;
    try {
      const target = new URL(href, window.location.href);
      const samePath = target.origin === window.location.origin &&
        normalizedPath(target.pathname) === normalizedPath(window.location.pathname);
      if (!samePath) return false;
      if (target.hash) return target.hash === window.location.hash;
      return normalizedPath(target.pathname) !== "/" || !window.location.hash;
    } catch (_) {
      return false;
    }
  };

  const cleanText = (value = "") => value.replace(/\s+/g, " ").trim();

  /* -----------------------------------------------------
     Header scroll state
  ----------------------------------------------------- */
  const updateHeader = () => {
    siteHeader?.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  /* -----------------------------------------------------
     Desktop submenus
  ----------------------------------------------------- */
  const desktopGroups = [...document.querySelectorAll(".ob-nav__group")];

  const closeDesktopSubmenus = (except = null) => {
    desktopGroups.forEach((group) => {
      if (group === except) return;
      group.classList.remove("is-open");
      group.querySelector(".ob-nav__submenu-toggle")?.setAttribute("aria-expanded", "false");
    });
  };

  desktopGroups.forEach((group) => {
    const toggle = group.querySelector(".ob-nav__submenu-toggle");
    const submenu = group.querySelector(".ob-submenu");
    if (!toggle || !submenu) return;

    let closeTimer = null;

    const cancelClose = () => {
      if (closeTimer) {
        window.clearTimeout(closeTimer);
        closeTimer = null;
      }
    };

    const setOpen = (open) => {
      cancelClose();
      if (open) closeDesktopSubmenus(group);
      group.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    };

    const scheduleClose = () => {
      cancelClose();
      closeTimer = window.setTimeout(() => setOpen(false), 140);
    };

    const parentLink = group.querySelector(".ob-nav__link");
    const touchPrimary = window.matchMedia("(hover: none), (pointer: coarse)");

    /*
      Mouse/trackpad desktops: true hover navigation.
      Touch tablets: never depend on hover because WebKit can synthesize
      pointerenter/pointerleave around a tap and immediately close the menu.
    */
    group.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") setOpen(true);
    });
    group.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse") scheduleClose();
    });
    submenu.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") cancelClose();
    });
    submenu.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse") scheduleClose();
    });

    /* Chevron is always an explicit submenu toggle. */
    toggle.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      setOpen(!group.classList.contains("is-open"));
    });

    /*
      Touch-tablet interaction:
      - first tap on Media/Blossoms opens and keeps the submenu visible
      - second tap on the already-open parent follows its normal link
      - tapping elsewhere closes the submenu
      This preserves the parent destination without sacrificing discoverability.
    */
    parentLink?.addEventListener("click", (event) => {
      const touchLike = touchPrimary.matches || event.detail === 0;
      if (!touchLike) return;

      if (!group.classList.contains("is-open")) {
        event.preventDefault();
        event.stopPropagation();
        setOpen(true);
      }
    });

    /* Prevent the browser's long-press link sheet on touch navigation parents. */
    parentLink?.addEventListener("contextmenu", (event) => {
      if (touchPrimary.matches) event.preventDefault();
    });

    group.addEventListener("focusin", () => setOpen(true));
    group.addEventListener("focusout", (event) => {
      if (!group.contains(event.relatedTarget)) scheduleClose();
    });
    group.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.focus();
      }
    });
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".ob-nav__group")) closeDesktopSubmenus();
  });

  /* Highlight exact submenu destination. */
  const updateSubmenuCurrentStates = () => {
    document.querySelectorAll(".ob-submenu__link[href], .ob-mobile-submenu__link[href]").forEach((link) => {
      const current = isCurrentSubmenuHref(link.getAttribute("href"));
      link.classList.toggle("is-current", current);
      if (current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };
  updateSubmenuCurrentStates();
  window.addEventListener("hashchange", updateSubmenuCurrentStates);

  /* -----------------------------------------------------
     Active main navigation
  ----------------------------------------------------- */
  const navLinks = [...document.querySelectorAll("[data-nav-key]")];

  const setActiveNav = (key) => {
    if (!key) return;
    navLinks.forEach((link) => {
      const active = link.dataset.navKey === key;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  };

  setActiveNav(body.dataset.activeNav || "welcome");

  if (body.classList.contains("page-home") && "IntersectionObserver" in window) {
    const sectionMap = [
      ["home", "welcome"],
      ["about", "story"],
      ["moments", "moments"],
      ["media", "media"],
      ["updates", "updates"]
    ];

    const observed = sectionMap
      .map(([id, key]) => [document.getElementById(id), key])
      .filter(([el]) => Boolean(el));

    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const match = observed.find(([el]) => el === visible.target);
      if (match) setActiveNav(match[1]);
    }, {
      rootMargin: "-32% 0px -52% 0px",
      threshold: [0.01, 0.2, 0.45]
    });

    observed.forEach(([el]) => observer.observe(el));
  }

  /* -----------------------------------------------------
     Mobile submenu accordions
  ----------------------------------------------------- */
  const mobileGroups = [...document.querySelectorAll(".ob-mobile-nav__group")];

  const closeMobileSubmenus = (except = null) => {
    mobileGroups.forEach((group) => {
      if (group === except) return;
      group.classList.remove("is-open");
      group.querySelector(".ob-mobile-nav__toggle")?.setAttribute("aria-expanded", "false");
    });
  };

  mobileGroups.forEach((group) => {
    const toggle = group.querySelector(".ob-mobile-nav__toggle");
    if (!toggle) return;
    toggle.addEventListener("click", () => {
      const open = !group.classList.contains("is-open");
      if (open) closeMobileSubmenus(group);
      group.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    });
  });

  /* -----------------------------------------------------
     Mobile menu
  ----------------------------------------------------- */
  /* -----------------------------------------------------
     Mobile menu viewport anchoring
     -----------------------------------------------------
     Static 58px/72px offsets drift on iOS/Chrome landscape as
     browser chrome changes the visible viewport. Measure the
     actual sticky-header bottom and expose it to Global.css.
  ----------------------------------------------------- */
  function syncMobileMenuAnchor() {
    if (!siteHeader) return;

    if (window.innerWidth > DESKTOP_BREAKPOINT) {
      root.style.removeProperty("--ob-mobile-menu-top");
      return;
    }

    const headerRect = siteHeader.getBoundingClientRect();
    const headerBottom = Math.max(0, Math.round(headerRect.bottom));
    root.style.setProperty("--ob-mobile-menu-top", `${headerBottom}px`);
  }

  syncMobileMenuAnchor();

  let menuWasFocusedBy = null;
  let lockedScrollY = 0;
  let menuScrollLocked = false;

  function lockPageForMobileMenu() {
    if (menuScrollLocked) return;

    lockedScrollY = window.scrollY || window.pageYOffset || 0;
    menuScrollLocked = true;

    /*
      iOS Safari/Chrome can continue moving the visual viewport even when
      overflow:hidden is applied to body. Freezing the document itself keeps
      the landscape navigation panel physically stationary on screen.
    */
    body.style.position = "fixed";
    body.style.top = `-${lockedScrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";
  }

  function unlockPageForMobileMenu() {
    if (!menuScrollLocked) return;

    body.style.position = "";
    body.style.top = "";
    body.style.left = "";
    body.style.right = "";
    body.style.width = "";
    body.style.overflow = "";

    menuScrollLocked = false;
    window.scrollTo(0, lockedScrollY);
  }

  function closeMenu({ restoreFocus = false } = {}) {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.classList.remove("is-open");
    menuToggle.classList.remove("is-active");
    mobileMenu.setAttribute("aria-hidden", "true");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    body.classList.remove("ob-menu-open");
    unlockPageForMobileMenu();
    closeMobileSubmenus();
    if (restoreFocus && menuWasFocusedBy) menuWasFocusedBy.focus();
  }

  function openMenu() {
    if (!mobileMenu || !menuToggle) return;
    syncMobileMenuAnchor();
    closeSearch();
    lockPageForMobileMenu();
    menuWasFocusedBy = document.activeElement;
    mobileMenu.classList.add("is-open");
    menuToggle.classList.add("is-active");
    mobileMenu.setAttribute("aria-hidden", "false");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close navigation menu");
    body.classList.add("ob-menu-open");

    const activeParent = mobileMenu.querySelector(".ob-mobile-nav__parent-link.active");
    const activeGroup = activeParent?.closest(".ob-mobile-nav__group");
    if (activeGroup) {
      activeGroup.classList.add("is-open");
      activeGroup.querySelector(".ob-mobile-nav__toggle")?.setAttribute("aria-expanded", "true");
    }

    requestAnimationFrame(() => {
      syncMobileMenuAnchor();
      mobileMenu.querySelector("a")?.focus({ preventScroll: true });
    });
  }

  menuToggle?.addEventListener("click", () => {
    mobileMenu?.classList.contains("is-open") ? closeMenu() : openMenu();
  });

  mobileMenu?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => closeMenu());
  });

  mobileMenu?.querySelectorAll("[data-menu-close]").forEach((el) => {
    el.addEventListener("click", () => closeMenu({ restoreFocus: true }));
  });

  window.addEventListener("resize", () => {
    syncMobileMenuAnchor();
    if (window.innerWidth > DESKTOP_BREAKPOINT) closeMenu();
  }, { passive: true });

  window.addEventListener("orientationchange", () => {
    window.setTimeout(syncMobileMenuAnchor, 80);
  });

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncMobileMenuAnchor, { passive: true });
    /* Do not reposition the open menu on visualViewport scroll.
       The page is scroll-locked while the menu is open, so moving the
       panel here would recreate the landscape drift we are preventing. */
  }

  /* -----------------------------------------------------
     Theme
  ----------------------------------------------------- */
  const getPreferredTheme = () => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") return saved;
    } catch (_) {}
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  };

  const applyTheme = (theme, persist = false) => {
    const dark = theme === "dark";
    root.dataset.theme = dark ? "dark" : "light";
    body.classList.toggle("dark-theme", dark); // keeps legacy page dark styles working

    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(dark));
      themeToggle.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    }
    if (themeGlyph) {
      themeGlyph.innerHTML = dark
        ? `<svg class="ob-theme-svg ob-theme-svg--sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
             <circle cx="12" cy="12" r="4.25"></circle>
             <path d="M12 2.25v2.1M12 19.65v2.1M2.25 12h2.1M19.65 12h2.1M5.1 5.1l1.48 1.48M17.42 17.42l1.48 1.48M18.9 5.1l-1.48 1.48M6.58 17.42L5.1 18.9"></path>
           </svg>`
        : `<svg class="ob-theme-svg ob-theme-svg--moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
             <path d="M20.1 15.4A8.2 8.2 0 0 1 8.6 3.9 8.7 8.7 0 1 0 20.1 15.4Z"></path>
           </svg>`;
    }

    if (persist) {
      try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (_) {}
    }
  };

  applyTheme(getPreferredTheme());
  themeToggle?.addEventListener("click", () => {
    applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
  });

  /* -----------------------------------------------------
     Global site search
  ----------------------------------------------------- */
  const SITE_INDEX = [
    { title: "Welcome", category: "Home", href: "index.html#home", keywords: "home welcome oombam" },
    { title: "Our Story", category: "Home", href: "index.html#about", keywords: "story journey memories" },
    { title: "Oom Eisaya", category: "Profile", href: "oom.html", keywords: "oom eisaya profile actress" },
    { title: "Bam Saralee", category: "Profile", href: "bam.html", keywords: "bam saralee profile actress" },
    { title: "Moments", category: "Home", href: "index.html#moments", keywords: "moments gallery memories" },
    { title: "Media", category: "Home", href: "index.html#media", keywords: "media videos soundtrack interviews" },
    { title: "Fulfill The Series", category: "Media", href: "just-the-two-of-us.html", keywords: "fulfill series archive video episodes" },
    { title: "Interviews", category: "Media", href: "index.html#media-interviews", keywords: "interviews official clips appearances videos" },
    { title: "Vlogs", category: "Media", href: "index.html#media-vlogs", keywords: "vlogs trips activities behind the scenes casual moments oombam" },
    { title: "Soundtrack", category: "Media", href: "index.html#media-soundtrack", keywords: "soundtrack music songs fulfill ost" },
    { title: "Community Blossoms", category: "Blossoms", href: "community.html", keywords: "community blossoms letters projects fan art" },
    { title: "Fan Letters", category: "Blossoms", href: "community.html#letters", keywords: "fan letters write oom bam oombam" },
    { title: "Community Guidelines", category: "Blossoms", href: "community-guidelines.html", keywords: "community rules guidelines privacy respect" },
    { title: "Submission Guidelines", category: "Blossoms", href: "submission-guidelines.html", keywords: "submission rules credit photos permission" },
    { title: "Updates", category: "Home", href: "index.html#updates", keywords: "updates schedule latest" }
  ];

  const pageSections = () => {
    const pageTitle = body.dataset.pageTitle || document.title;
    const candidates = [...document.querySelectorAll("main section, main article")];
    const seen = new Set();

    return candidates.flatMap((el, index) => {
      const heading = el.querySelector("h1, h2, h3, [aria-label]");
      const title = cleanText(heading?.textContent || heading?.getAttribute?.("aria-label") || "");
      if (!title || seen.has(title.toLowerCase())) return [];
      seen.add(title.toLowerCase());

      if (!el.id) el.id = `page-search-${index + 1}`;
      const text = cleanText(el.textContent).slice(0, 420);
      const snippet = text.length > 140 ? `${text.slice(0, 137)}…` : text;
      return [{
        title,
        category: pageTitle,
        href: `#${el.id}`,
        keywords: `${title} ${text}`.toLowerCase(),
        snippet,
        local: true
      }];
    });
  };

  let localIndex = [];
  let searchWasFocusedBy = null;

  function navigateOrScroll(href) {
    if (!href) return;
    const targetUrl = new URL(href, window.location.href);
    if (samePage(href) && targetUrl.hash) {
      const target = document.querySelector(targetUrl.hash);
      if (target) {
        const offset = siteHeader?.offsetHeight || 0;
        const top = target.getBoundingClientRect().top + window.scrollY - offset - 12;
        window.scrollTo({ top, behavior: "smooth" });
        return;
      }
    }
    window.location.href = href;
  }

  function makeSearchResult(item) {
    const link = document.createElement("a");
    link.className = "ob-search-result";
    link.href = item.href;

    const copy = document.createElement("div");
    const category = document.createElement("span");
    category.className = "ob-search-result__category";
    category.textContent = item.category;
    const title = document.createElement("strong");
    title.className = "ob-search-result__title";
    title.textContent = item.title;
    copy.append(category, title);

    if (item.snippet) {
      const snippet = document.createElement("small");
      snippet.className = "ob-search-result__snippet";
      snippet.textContent = item.snippet;
      copy.append(snippet);
    }

    const arrow = document.createElement("em");
    arrow.className = "ob-search-result__arrow";
    arrow.textContent = "↗";
    link.append(copy, arrow);

    link.addEventListener("click", (event) => {
      if (item.local || samePage(item.href)) {
        event.preventDefault();
        closeSearch();
        navigateOrScroll(item.href);
      }
    });
    return link;
  }

  function renderSearch(query = "") {
    if (!searchResults) return;
    const q = cleanText(query).toLowerCase();
    searchResults.replaceChildren();

    if (!q) {
      if (searchStatus) searchStatus.textContent = "Start typing to search pages and sections.";
      return;
    }

    const source = [...SITE_INDEX, ...localIndex];
    const results = source.filter((item) =>
      `${item.title} ${item.category} ${item.keywords || ""}`.toLowerCase().includes(q)
    );

    const deduped = [];
    const seen = new Set();
    for (const item of results) {
      const key = `${item.title}|${item.href}`.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        deduped.push(item);
      }
      if (deduped.length === 8) break;
    }

    if (!deduped.length) {
      const empty = document.createElement("p");
      empty.className = "ob-site-search__empty";
      empty.textContent = `No result found for “${query}”. Try Oom, Bam, Fulfill, Interviews, or Blossoms.`;
      searchResults.append(empty);
      if (searchStatus) searchStatus.textContent = "No matching pages or sections found.";
      return;
    }

    if (searchStatus) {
      searchStatus.textContent = `${deduped.length} result${deduped.length === 1 ? "" : "s"} found.`;
    }
    deduped.forEach((item) => searchResults.append(makeSearchResult(item)));
  }

  function openSearch() {
    if (!siteSearch || !searchToggle || !searchInput) return;
    closeMenu();
    localIndex = pageSections();
    searchWasFocusedBy = document.activeElement;
    siteSearch.hidden = false;
    siteSearch.setAttribute("aria-hidden", "false");
    searchToggle.setAttribute("aria-expanded", "true");
    renderSearch(searchInput.value);
    requestAnimationFrame(() => searchInput.focus({ preventScroll: true }));
  }

  function closeSearch({ restoreFocus = false } = {}) {
    if (!siteSearch || !searchToggle) return;
    siteSearch.hidden = true;
    siteSearch.setAttribute("aria-hidden", "true");
    searchToggle.setAttribute("aria-expanded", "false");
    searchResults?.replaceChildren();
    if (searchStatus) searchStatus.textContent = "Start typing to search pages and sections.";
    if (restoreFocus && searchWasFocusedBy) searchWasFocusedBy.focus();
  }

  searchToggle?.addEventListener("click", () => {
    if (!siteSearch) return;
    siteSearch.hidden ? openSearch() : closeSearch({ restoreFocus: true });
  });

  searchForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    renderSearch(searchInput?.value || "");
  });

  searchInput?.addEventListener("input", () => renderSearch(searchInput.value));

  /* -----------------------------------------------------
     Keyboard + same-page navigation
  ----------------------------------------------------- */
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    closeDesktopSubmenus();
    if (siteSearch && !siteSearch.hidden) closeSearch({ restoreFocus: true });
    else if (mobileMenu?.classList.contains("is-open")) closeMenu({ restoreFocus: true });
  });

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link || link.closest(".ob-search-result")) return;
    const href = link.getAttribute("href");
    if (!href || !samePage(href)) return;
    const targetUrl = new URL(href, window.location.href);
    if (!targetUrl.hash) return;
    const target = document.querySelector(targetUrl.hash);
    if (!target) return;
    event.preventDefault();
    closeMenu();
    navigateOrScroll(href);
  });




  /* -----------------------------------------------------
     Interviews archive runtime verification
  ----------------------------------------------------- */
  if (document.querySelector("[data-interviews-open]") && !document.getElementById("interviewsModal")) {
    console.warn("[OomBam] Interviews trigger found but Interviews modal markup is missing.");
  }

  /* -----------------------------------------------------
     Homepage Interviews Archive — in-page modal
  ----------------------------------------------------- */
  const INTERVIEW_ITEMS = [
  {
    "title": "Character introduction: Pafun",
    "category": "quick",
    "platform": "TikTok",
    "url": "https://www.tiktok.com/@oombam_ch3/video/7629251593849933077"
  },
  {
    "title": "Character introduction: Aioon",
    "category": "quick",
    "platform": "TikTok",
    "url": "https://www.tiktok.com/@oombam_ch3/video/7629411087493909768"
  },
  {
    "title": "Save the Date 𝒜𝒾𝑜𝑜𝓃 🩵 𝒫𝒶𝒻𝓊𝓃",
    "category": "features",
    "platform": "TikTok",
    "url": "https://www.tiktok.com/@oombam_ch3/video/7630385428822084882"
  },
  {
    "title": "🐧🦭 Behind the Scenes at the Fulfill Series Blessing Ceremony ✨🩵",
    "category": "features",
    "platform": "TikTok",
    "url": "https://www.tiktok.com/@oombam_ch3/video/7631181076773326101"
  },
  {
    "title": "My Ambulove EP.43 — Oom & Bam | GoyNattyDream",
    "category": "long",
    "platform": "YouTube",
    "url": "https://www.youtube.com/watch?v=PfPtNgyRIiw&t=96s"
  },
  {
    "title": "Uncut — OomBam on Preaw Pak EP.20 | Sam Roasters x BeneBene.bkk",
    "category": "long",
    "platform": "YouTube",
    "url": "https://www.youtube.com/watch?v=I-XsZuycpI0"
  },
  {
    "title": "OomBam Interview: I’m so glad it’s you | SERIES SOCIETY",
    "category": "long",
    "platform": "YouTube",
    "url": "https://www.youtube.com/watch?v=eFhgj2ZJ7I4"
  },
  {
    "title": "A Feel-Good English Chat with Sapphic Pair Oom–Bam | Kham Nee Dee Feat. EP.195",
    "category": "long",
    "platform": "YouTube",
    "url": "https://www.youtube.com/watch?v=8LDF9li9Y-c"
  },
  {
    "title": "If You Can’t Take It Anymore, Just Cry — Oom & Bam Open Up About Life and Learning to Love Themselves | Dear Myself EP.38",
    "category": "long",
    "platform": "YouTube",
    "url": "https://www.youtube.com/watch?v=fUY-qq8x1y8&t=911s"
  },
  {
    "title": "Fulfill — Oom Eisaya & Bam Saralee | Time to Talk EP.64",
    "category": "long",
    "platform": "YouTube",
    "url": "https://www.youtube.com/watch?v=5CY1PWgf_po"
  },
  {
    "title": "Fun Interview & Games with OomBam x Doo Yuri Pai Wan Wan | Fun Talk with #OomBam",
    "category": "long",
    "platform": "YouTube",
    "url": "https://www.youtube.com/watch?v=vYDWOW3RETo&t=56s"
  },
  {
    "title": "ELLE Ask Me Anything: OomBam",
    "category": "quick",
    "platform": "X",
    "url": "https://x.com/ELLEThailand/status/2063173680902152663/video/1"
  },
  {
    "title": "OomBam’s 2nd DaraLive Interview | Fulfill [ENG SUB]",
    "category": "long",
    "platform": "YouTube",
    "url": "https://www.youtube.com/watch?v=JCSxcdHJvDw"
  },
  {
    "title": "ARMCHAIR: Casual Talk, Serious Conversations — Oom Eisaya & Bam Saralee | EP.31",
    "category": "long",
    "platform": "YouTube",
    "url": "https://www.youtube.com/watch?v=fCBLvksldCQ"
  },
  {
    "title": "LIVE: Oom Eisaya Celebrates Her Birthday at ‘OOM Eisaya Birthday Charity 2026’",
    "category": "features",
    "platform": "YouTube",
    "url": "https://www.youtube.com/watch?v=98y6aPkV33A"
  },
  {
    "title": "PODKAZZ EP.14 — Oom–Bam: Friendship, Dreams & a Message to Their Fans",
    "category": "long",
    "platform": "YouTube",
    "url": "https://www.youtube.com/watch?v=9sCz53r9yWA"
  },
  {
    "title": "You Know Me EP.27 — OomBam: Every Step of Growth Has a Story and Enriches Our Lives | Khaosod",
    "category": "long",
    "platform": "YouTube",
    "url": "https://www.youtube.com/watch?v=eLleedcKO0Y"
  },
  {
    "title": "OomBam x Blooming with You Interview 11.07.2026 | BLOOMING DAY WITH OOMBAM #OomBam1stFansign",
    "category": "features",
    "platform": "YouTube",
    "url": "https://www.youtube.com/watch?v=0O0tUDjoHak"
  },
  {
    "title": "Oom–Bam on Finding Comfort in Having a Partner, Choosing Opposing Teams for #GirlCup, and Watching Their Rivalry Turn Adorable",
    "category": "features",
    "platform": "YouTube",
    "url": "https://www.youtube.com/watch?v=BenfzXARvqo"
  },
  {
    "title": "Did they live happily ever after? | I talked to Oom and Bam about the series Fullfill!",
    "category": "long",
    "platform": "YouTube",
    "url": "https://www.youtube.com/watch?v=PmKK4UBLYFs"
  }
];

  const interviewsModal = document.getElementById("interviewsModal");
  const interviewsGrid = document.getElementById("interviewsGrid");
  const interviewsAllView = document.getElementById("interviewsAllView");
  const interviewsView = document.getElementById("interviewsView");
  const interviewPlayerView = document.getElementById("interviewPlayerView");
  const interviewPlayerShell = document.getElementById("interviewPlayerShell");
  const interviewPlayerTitle = document.getElementById("interviewPlayerTitle");
  const interviewPlayerPlatform = document.getElementById("interviewPlayerPlatform");
  const interviewPlayerOriginal = document.getElementById("interviewPlayerOriginal");
  const interviewTabs = [...document.querySelectorAll("[data-interview-filter]")];
  const interviewOpeners = [...document.querySelectorAll("[data-interviews-open]")];
  const interviewClosers = [...document.querySelectorAll("[data-interviews-close]")];
  let interviewsLastFocus = null;
  let interviewsScrollY = 0;
  let archiveLimit = 8;
  let archiveQuery = "";
  let archiveSort = "original";

  const youtubeIdFromUrl = (url) => { try { const parsed = new URL(url); if (parsed.hostname.includes("youtu.be")) return parsed.pathname.slice(1); return parsed.searchParams.get("v"); } catch (_) { return ""; } };
  const tiktokIdFromUrl = (url) => { const match = String(url).match(/\/video\/(\d+)/); return match ? match[1] : ""; };
  const interviewCategoryLabel = (category) => ({ long: "Long-form", quick: "Quick Interview", features: "Feature" }[category] || "Interview");
  const interviewThumb = (item) => item.platform === "YouTube" ? `https://i.ytimg.com/vi/${youtubeIdFromUrl(item.url)}/maxresdefault.jpg` : "";
  const addMediaPreview = (container, item) => {
    if (item.platform === "YouTube") {
      const img=document.createElement("img"); img.src=interviewThumb(item); img.alt=""; img.loading="lazy";
      img.onerror=()=>{ img.onerror=null; img.src=`https://i.ytimg.com/vi/${youtubeIdFromUrl(item.url)}/hqdefault.jpg`; };
      container.append(img); return;
    }
    if (item.platform === "TikTok") {
      const poster=document.createElement("span"); poster.className="interview-media-preview__external interview-media-preview__external--tiktok";
      poster.innerHTML='<span class="external-media-mark">♪</span><span class="external-media-copy"><b>@oombam_ch3</b><small>WATCH ON TIKTOK ↗</small></span>';
      container.append(poster); return;
    }
    const poster=document.createElement("span"); poster.className="interview-media-preview__external interview-media-preview__external--x";
    poster.innerHTML='<span class="external-media-mark">𝕏</span><span class="external-media-copy"><b>Original post</b><small>VIEW ON X ↗</small></span>';
    container.append(poster);
  };
  const byTitle = (needle) => INTERVIEW_ITEMS.find(item => item.title.includes(needle));

  function watchInterview(item) {
    if (!item) return;
    if (item.platform === "X" || item.platform === "TikTok") window.open(item.url, "_blank", "noopener,noreferrer");
    else openInterviewPlayer(item);
  }

  function makeButton(className, text, item) {
    const button = document.createElement("button"); button.type="button"; button.className=className; button.textContent=text;
    button.addEventListener("click", () => watchInterview(item)); return button;
  }

  function buildInterviewCard(item) {
    const card=document.createElement("article"); card.className="interview-card"; card.dataset.category=item.category;
    const top=document.createElement("div"); top.className="interview-card__top";
    const platform=document.createElement("span"); platform.className=`interview-platform interview-platform--${item.platform.toLowerCase()}`; platform.textContent=item.platform;
    const category=document.createElement("span"); category.className="interview-card__category"; category.textContent=interviewCategoryLabel(item.category); top.append(platform,category);
    const title=document.createElement("h3"); title.textContent=item.title;
    card.append(top,title,makeButton("interview-card__action",item.platform === "X" ? "Open on X ↗" : "Watch →",item)); return card;
  }

  function createThumbCard(item, cls="") {
    const card=document.createElement("button"); card.type="button"; card.className=`interview-thumb-card ${cls}`; card.setAttribute("aria-label",`Watch ${item.title}`);
    const media=document.createElement("span"); media.className="interview-thumb-card__media";
    addMediaPreview(media,item);
    const badge=document.createElement("span"); badge.className="interview-thumb-card__badge"; badge.textContent=item.platform; media.append(badge);
    const title=document.createElement("strong"); title.textContent=item.title;
    const meta=document.createElement("small"); meta.textContent=interviewCategoryLabel(item.category);
    card.append(media,title,meta); card.addEventListener("click",()=>watchInterview(item)); return card;
  }

  function renderAllInterviews() {
    if (!interviewsAllView) return;
    interviewsAllView.replaceChildren();
    const hero=byTitle("If You Can’t Take It Anymore");
    const worth=[byTitle("PODKAZZ EP.14"),byTitle("You Know Me EP.27"),byTitle("Blooming with You Interview")].filter(Boolean);
    const top=document.createElement("div"); top.className="interviews-editorial-top";
    const heroCard=document.createElement("article"); heroCard.className="interviews-hero"; heroCard.style.setProperty("--hero-image",`url('${interviewThumb(hero)}')`);
    heroCard.innerHTML=`<div class="interviews-hero__shade"></div><div class="interviews-hero__copy"><span class="interviews-kicker">Featured Interview</span><p>Oom &amp; Bam open up about life and learning to love themselves.</p><small>DEAR MYSELF EP.38 · YOUTUBE · LONG-FORM</small></div>`;
    heroCard.querySelector('.interviews-hero__copy').append(makeButton("interviews-watch-button","▶  WATCH INTERVIEW",hero));
    const worthBox=document.createElement("aside"); worthBox.className="interviews-worth"; worthBox.innerHTML='<div class="interviews-section-head"><h3>Worth Watching</h3><button type="button" data-go-long>SEE ALL →</button></div>';
    worth.forEach(item=>worthBox.append(createThumbCard(item,"is-compact"))); worthBox.querySelector('[data-go-long]').onclick=()=>setInterviewFilter('long'); top.append(heroCard,worthBox); interviewsAllView.append(top);

    const mood=document.createElement("section"); mood.className="interviews-moods"; mood.innerHTML='<div class="interviews-section-head"><h3>Explore by Mood</h3><span>Find the kind of conversation you’re in the mood for.</span></div>';
    const moodGrid=document.createElement("div"); moodGrid.className="interviews-mood-grid";
    [
      ["♡","Heart-to-Heart","Thoughtful talks, life, and meaningful stories.",hero],
      ["✿","Their Journey","OomBam’s journey and special moments.",byTitle("You Know Me EP.27")],
      ["⌁","Fun & Chaotic","Games, challenges, and lighthearted chats.",byTitle("Fun Interview & Games")],
      ["▣","Behind the Scenes","Fulfill, production, and candid moments.",byTitle("Blessing Ceremony")]
    ].forEach(([icon,title,desc,item])=>{ const b=document.createElement('button'); b.type='button'; b.className='interviews-mood-card'; const media=document.createElement('span'); media.className='interviews-mood-card__media'; addMediaPreview(media,item); b.append(media); const copy=document.createElement('span'); copy.className='interviews-mood-card__copy'; copy.innerHTML=`<span>${icon}</span><strong>${title}</strong><small>${desc}</small><i>→</i>`; b.append(copy); b.onclick=()=>watchInterview(item); moodGrid.append(b); }); mood.append(moodGrid); interviewsAllView.append(mood);

    const quickItems=INTERVIEW_ITEMS.filter(i=>i.category==='quick'||i.platform==='TikTok');
    const quick=document.createElement('section'); quick.className='interviews-quick'; quick.innerHTML='<div class="interviews-section-head"><div><h3>Quick Watch</h3><span>Little conversations &amp; moments you can watch anytime.</span></div><button type="button" data-go-quick>VIEW ALL →</button></div>';
    const rail=document.createElement('div'); rail.className='interviews-quick-rail'; quickItems.forEach(i=>rail.append(createThumbCard(i,'is-quick'))); quick.append(rail); quick.querySelector('[data-go-quick]').onclick=()=>setInterviewFilter('quick'); interviewsAllView.append(quick);

    const archive=document.createElement('section'); archive.className='interviews-archive'; archive.innerHTML=`<div class="interviews-section-head interviews-archive-head"><div><h3>From the Archive</h3><span>A complete collection of interviews.</span></div><div class="interviews-archive-tools"><label class="interviews-search">⌕ <input type="search" placeholder="Search interviews…" value="${archiveQuery.replace(/"/g,'&quot;')}"></label><select aria-label="Sort interviews"><option value="original">Curated</option><option value="az">A–Z</option></select><button type="button" class="interviews-surprise">✦ Surprise Me</button></div></div><div class="interviews-archive-grid"></div>`;
    const grid=archive.querySelector('.interviews-archive-grid');
    let items=INTERVIEW_ITEMS.filter(i=>i!==hero && i.title.toLowerCase().includes(archiveQuery.toLowerCase())); if(archiveSort==='az') items=[...items].sort((a,b)=>a.title.localeCompare(b.title));
    items.slice(0,archiveLimit).forEach(i=>grid.append(createThumbCard(i,'is-archive')));
    if(items.length>archiveLimit){ const more=document.createElement('button'); more.type='button'; more.className='interviews-load-more'; more.textContent='LOAD MORE'; more.onclick=()=>{archiveLimit+=8;renderAllInterviews()}; archive.append(more); }
    archive.querySelector('input').addEventListener('input',e=>{archiveQuery=e.target.value;archiveLimit=8;renderAllInterviews(); requestAnimationFrame(()=>interviewsAllView.querySelector('.interviews-search input')?.focus());});
    const select=archive.querySelector('select'); select.value=archiveSort; select.onchange=e=>{archiveSort=e.target.value;renderAllInterviews()};
    archive.querySelector('.interviews-surprise').onclick=()=>watchInterview(INTERVIEW_ITEMS[Math.floor(Math.random()*INTERVIEW_ITEMS.length)]); interviewsAllView.append(archive);
  }

  function renderInterviews(filter="all") {
    if (!interviewsGrid || !interviewsAllView) return;
    if(filter==='all'){ interviewsGrid.hidden=true; interviewsAllView.hidden=false; renderAllInterviews(); return; }
    interviewsAllView.hidden=true; interviewsGrid.hidden=false; interviewsGrid.replaceChildren(...INTERVIEW_ITEMS.filter(i=>i.category===filter).map(buildInterviewCard));
  }
  function setInterviewFilter(filter){ interviewTabs.forEach(tab=>{const active=tab.dataset.interviewFilter===filter;tab.classList.toggle('is-active',active);tab.setAttribute('aria-selected',String(active));}); renderInterviews(filter); }
  function resetInterviewPlayer(){ if(interviewPlayerShell)interviewPlayerShell.replaceChildren(); if(interviewPlayerView)interviewPlayerView.hidden=true; if(interviewsView)interviewsView.hidden=false; }
  function openInterviewPlayer(item){ if(!interviewPlayerShell||!interviewPlayerView||!interviewsView)return; interviewPlayerShell.replaceChildren(); const iframe=document.createElement('iframe'); iframe.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';iframe.referrerPolicy='strict-origin-when-cross-origin';iframe.allowFullscreen=true;iframe.loading='lazy';iframe.title=item.title; if(item.platform==='YouTube'){iframe.src=`https://www.youtube-nocookie.com/embed/${youtubeIdFromUrl(item.url)}?rel=0`;iframe.className='interview-player-frame interview-player-frame--youtube';}else if(item.platform==='TikTok'){iframe.src=`https://www.tiktok.com/player/v1/${tiktokIdFromUrl(item.url)}?autoplay=0&loop=0`;iframe.className='interview-player-frame interview-player-frame--tiktok';} interviewPlayerShell.append(iframe);interviewPlayerTitle.textContent=item.title;interviewPlayerPlatform.textContent=`${item.platform} • ${interviewCategoryLabel(item.category)}`;interviewPlayerOriginal.href=item.url;interviewPlayerOriginal.textContent=`Open on ${item.platform} ↗`;interviewsView.hidden=true;interviewPlayerView.hidden=false;interviewPlayerView.scrollIntoView({block:'start'}); }
  function openInterviewsModal(){ if(!interviewsModal)return;interviewsLastFocus=document.activeElement;interviewsScrollY=window.scrollY||0;resetInterviewPlayer();setInterviewFilter('all');interviewsModal.classList.add('is-open');interviewsModal.setAttribute('aria-hidden','false');body.classList.add('interviews-open');requestAnimationFrame(()=>interviewsModal.querySelector('.interviews-modal__close')?.focus({preventScroll:true})); }
  function closeInterviewsModal(){if(!interviewsModal)return;interviewsModal.classList.remove('is-open');interviewsModal.setAttribute('aria-hidden','true');body.classList.remove('interviews-open');resetInterviewPlayer();window.scrollTo(0,interviewsScrollY);interviewsLastFocus?.focus?.({preventScroll:true});}
  interviewOpeners.forEach(b=>b.addEventListener('click',openInterviewsModal)); interviewClosers.forEach(b=>b.addEventListener('click',closeInterviewsModal)); interviewTabs.forEach(tab=>tab.addEventListener('click',()=>setInterviewFilter(tab.dataset.interviewFilter))); document.querySelector('[data-interview-back]')?.addEventListener('click',resetInterviewPlayer); document.addEventListener('keydown',e=>{if(e.key==='Escape'&&interviewsModal?.classList.contains('is-open'))closeInterviewsModal();}); renderInterviews('all');
  /* -----------------------------------------------------
     Homepage Vlogs Archive — in-page modal
  ----------------------------------------------------- */
  const VLOG_ITEMS = [
    {"title":"Practicing for Their Honeymoon in Hong Kong","platform":"YouTube","url":"https://www.youtube.com/watch?v=uld1-ODX768"},
    {"title":"Mini Vlog: A Merit-Making Trip That Feels More Like a Date?!","platform":"X","url":"https://x.com/OomBam_CH3/status/2063893796656427286/video/1"},
    {"title":"Ending the Year on a Warm Note with the ‘New Year Pajama Party’","platform":"YouTube","url":"https://www.youtube.com/watch?v=5waayw1E2yA"},
    {"title":"Horseback Riding Is Just an Excuse, But… I Want You in Every Universe","platform":"YouTube","url":"https://www.youtube.com/watch?v=9gYJCDoVlqE"},
    {"title":"Step Dance ( Love )","platform":"YouTube","url":"https://www.youtube.com/watch?v=epGazWVi2hk"},
    {"title":"Children’s Day at our house... what a chaotic mess","platform":"YouTube","url":"https://youtu.be/M1YMvsFnCck?si=jWjZCoNqhXWtXfOG"},
    {"title":"What kind of archery is this that it’s so sweet?","platform":"YouTube","url":"https://www.youtube.com/watch?v=m1I2iHH_amw&list=PLDIqVRSvaz9Jzz3KrDM2RX0j0OMokb97P"}
  ];

  const vlogsModal = document.getElementById("vlogsModal");
  const vlogsGrid = document.getElementById("vlogsGrid");
  const vlogsView = document.getElementById("vlogsView");
  const vlogPlayerView = document.getElementById("vlogPlayerView");
  const vlogPlayerShell = document.getElementById("vlogPlayerShell");
  const vlogPlayerTitle = document.getElementById("vlogPlayerTitle");
  const vlogPlayerPlatform = document.getElementById("vlogPlayerPlatform");
  const vlogPlayerOriginal = document.getElementById("vlogPlayerOriginal");
  const vlogOpeners = [...document.querySelectorAll("[data-vlogs-open]")];
  const vlogClosers = [...document.querySelectorAll("[data-vlogs-close]")];
  let vlogsLastFocus = null;
  let vlogsScrollY = 0;

  const vlogThumb = (item) => item.platform === "YouTube" ? `https://i.ytimg.com/vi/${youtubeIdFromUrl(item.url)}/maxresdefault.jpg` : "";
  function buildVlogMediaCard(item, cls="") {
    const card=document.createElement("button"); card.type="button"; card.className=`vlog-media-card ${cls}`;
    const media=document.createElement("span"); media.className="vlog-media-card__media";
    if(item.platform==="YouTube"){ const img=document.createElement("img"); img.src=vlogThumb(item); img.alt=""; img.loading="lazy"; img.onerror=()=>{img.onerror=null;img.src=`https://i.ytimg.com/vi/${youtubeIdFromUrl(item.url)}/hqdefault.jpg`}; media.append(img); }
    else { const ext=document.createElement("span"); ext.className="vlog-external-cover"; ext.innerHTML='<b>𝕏</b><small>WATCH ORIGINAL VIDEO ↗</small>'; media.append(ext); }
    const badge=document.createElement("span"); badge.className="vlog-media-card__badge"; badge.textContent=item.platform; media.append(badge);
    const title=document.createElement("strong"); title.textContent=item.title; card.append(media,title);
    card.onclick=()=> item.platform==="X" ? window.open(item.url,"_blank","noopener,noreferrer") : openVlogPlayer(item); return card;
  }
  function renderVlogs() {
    if (!vlogsGrid) return; vlogsGrid.className="vlogs-editorial"; vlogsGrid.replaceChildren();
    const hero=VLOG_ITEMS[0], rest=VLOG_ITEMS.slice(1);
    const top=document.createElement("section"); top.className="vlogs-editorial-top";
    const heroCard=document.createElement("article"); heroCard.className="vlogs-hero"; heroCard.style.setProperty("--vlog-hero",`url('${vlogThumb(hero)}')`);
    heroCard.innerHTML='<div class="vlogs-hero__shade"></div><div class="vlogs-hero__copy"><span>FEATURED VLOG</span><h3>Practicing for Their Honeymoon in Hong Kong</h3><small>YOUTUBE · OOMBAM VLOG</small><button type="button">▶ WATCH VLOG</button></div>'; heroCard.querySelector("button").onclick=()=>openVlogPlayer(hero);
    const picks=document.createElement("aside"); picks.className="vlogs-picks"; picks.innerHTML='<h3>More to Watch</h3>'; rest.slice(0,3).forEach(i=>picks.append(buildVlogMediaCard(i,"is-compact"))); top.append(heroCard,picks);
    const archive=document.createElement("section"); archive.className="vlogs-archive"; archive.innerHTML='<div class="vlogs-archive-head"><div><h3>Vlog Archive</h3><p>Trips, activities, celebrations, and little memories with Oom &amp; Bam.</p></div></div>'; const grid=document.createElement("div"); grid.className="vlogs-media-grid"; rest.forEach(i=>grid.append(buildVlogMediaCard(i))); archive.append(grid); vlogsGrid.append(top,archive);
  }

  function resetVlogPlayer() {
    if (vlogPlayerShell) vlogPlayerShell.replaceChildren();
    if (vlogPlayerView) vlogPlayerView.hidden = true;
    if (vlogsView) vlogsView.hidden = false;
  }

  function openVlogPlayer(item) {
    if (!vlogPlayerShell || !vlogPlayerView || !vlogsView) return;

    vlogPlayerShell.replaceChildren();

    const iframe = document.createElement("iframe");
    iframe.className = "vlog-player-frame vlog-player-frame--youtube";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.allowFullscreen = true;
    iframe.loading = "lazy";
    iframe.title = item.title;

    const id = youtubeIdFromUrl(item.url);
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?rel=0`;

    vlogPlayerShell.append(iframe);
    vlogPlayerTitle.textContent = item.title;
    vlogPlayerPlatform.textContent = item.platform;
    vlogPlayerOriginal.href = item.url;
    vlogPlayerOriginal.textContent = `Open on ${item.platform} ↗`;

    vlogsView.hidden = true;
    vlogPlayerView.hidden = false;
    vlogPlayerView.scrollIntoView({ block: "start" });
  }

  function openVlogsModal() {
    if (!vlogsModal) return;
    vlogsLastFocus = document.activeElement;
    vlogsScrollY = window.scrollY || 0;
    resetVlogPlayer();
    renderVlogs();
    vlogsModal.classList.add("is-open");
    vlogsModal.setAttribute("aria-hidden", "false");
    body.classList.add("vlogs-open");
    requestAnimationFrame(() => vlogsModal.querySelector(".vlogs-modal__close")?.focus({ preventScroll: true }));
  }

  function closeVlogsModal() {
    if (!vlogsModal) return;
    vlogsModal.classList.remove("is-open");
    vlogsModal.setAttribute("aria-hidden", "true");
    body.classList.remove("vlogs-open");
    resetVlogPlayer();
    window.scrollTo(0, vlogsScrollY);
    vlogsLastFocus?.focus?.({ preventScroll: true });
  }

  vlogOpeners.forEach((button) => button.addEventListener("click", openVlogsModal));
  vlogClosers.forEach((button) => button.addEventListener("click", closeVlogsModal));
  document.querySelector("[data-vlog-back]")?.addEventListener("click", resetVlogPlayer);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && vlogsModal?.classList.contains("is-open")) {
      closeVlogsModal();
    }
  });

  renderVlogs();



  /* -----------------------------------------------------
     Media submenu navigation
     Desktop + mobile:
     - Interviews opens Interviews modal
     - Vlogs opens Vlogs modal
     - Soundtrack scrolls to soundtrack thumbnail
  ----------------------------------------------------- */
  function scrollToMediaCard(selector) {
    const target = document.querySelector(selector);
    if (!target) return;

    closeDesktopSubmenus();
    closeMenu();

    const offset = siteHeader?.offsetHeight || 0;
    const top = target.getBoundingClientRect().top + window.scrollY - offset - 18;

    window.scrollTo({
      top: Math.max(0, top),
      behavior: "smooth"
    });

    target.classList.add("media-nav-target");
    window.setTimeout(() => target.classList.remove("media-nav-target"), 1200);
  }

  document.querySelectorAll("[data-open-interviews-nav]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      closeDesktopSubmenus();
      closeMenu();
      openInterviewsModal();
    });
  });

  document.querySelectorAll("[data-open-vlogs-nav]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      closeDesktopSubmenus();
      closeMenu();
      openVlogsModal();
    });
  });

  document.querySelectorAll("[data-scroll-soundtrack-nav]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      scrollToMediaCard("#media-soundtrack");
    });
  });


  /* Dynamic footer year */
  const currentYear = document.getElementById("currentYear");
  if (currentYear) currentYear.textContent = new Date().getFullYear();


})();


/* =========================================================
   Homepage Moments — monthly modal archive
========================================================= */
(() => {
  const body = document.body;

  const MOMENTS_MONTHS = [
    {
      "key": "november",
      "eyebrow": "NOVEMBER 2026",
      "title": "November in Frames",
      "intro": "November captured Oom and Bam in different settings, from Bam's BEAUTRIUM anniversary appearance to their shared moments at the Channel 3 Calendar event. The month ended on a special note as the pair received the Rising Star Award at the ELLE MEN Style Awards 2026 — a milestone worth remembering and a celebration of how far they have come, both individually and together.",
      "image": "assets/images/2026/Nov/OB_Nov2026.webp",
      "alt": "Oom and Bam — November 2026 moments",
      "creditText": "Photo: @oombam_ch3 – Instagram",
      "creditHref": "https://www.instagram.com/oombam_ch3/",
      "events": [
        {
          "date": "25 Nov",
          "title": "ELLE MEN Style Awards 2026",
          "summary": "It was a memorable evening for Oom and Bam at the ELLE MEN Style Awards 2026, where they received the Rising Star 2026 Award. The recognition marked another milestone in their growing careers and gave fans another reason to celebrate how far the pair has come.",
          "image": "assets/images/2026/Nov/OB_Elle_Awards/OB_Elle%20%281%29.webp",
          "creditLinks": [
            {
              "label": "@oombam_ch3 – Instagram",
              "href": "https://www.instagram.com/oombam_ch3/"
            }
          ],
          "detail": {
            "title": "ELLE MEN Style Awards 2026",
            "eyebrow": "25 NOVEMBER 2026",
            "narrativeParts": [
              "It was a memorable evening for Oom and Bam at the ELLE MEN Style Awards 2026, where they received the Rising Star 2026 Award. The recognition marked another milestone in their growing careers and gave fans another reason to celebrate how far the pair has come."
            ],
            "creditLinks": [
              {
                "label": "@oombam_ch3 – Instagram",
                "href": "https://www.instagram.com/oombam_ch3/"
              }
            ],
            "galleries": {
              "pair": [
                "assets/images/2026/Nov/OB_Elle_Awards/OB_Elle%20%281%29.webp",
                "assets/images/2026/Nov/OB_Elle_Awards/OB_Elle%20%282%29.webp",
                "assets/images/2026/Nov/OB_Elle_Awards/OB_Elle%20%283%29.webp",
                "assets/images/2026/Nov/OB_Elle_Awards/OB_Elle%20%284%29.webp",
                "assets/images/2026/Nov/OB_Elle_Awards/OB_Elle%20%285%29.webp",
                "assets/images/2026/Nov/OB_Elle_Awards/OB_Elle%20%286%29.webp",
                "assets/images/2026/Nov/OB_Elle_Awards/OB_Elle%20%287%29.webp",
                "assets/images/2026/Nov/OB_Elle_Awards/OB_Elle%20%288%29.webp",
                "assets/images/2026/Nov/OB_Elle_Awards/OB_Elle%20%289%29.webp",
                "assets/images/2026/Nov/OB_Elle_Awards/OB_Elle%20%2810%29.webp"
              ]
            }
          }
        },
        {
          "date": "17 Nov",
          "title": "Channel 3 Calendar 2027",
          "summary": "As the year drew closer to its end, Oom and Bam took part in Channel 3's annual calendar event at Maleenont Tower. Fans were able to follow the event through Ch3Thailand's Facebook livestream. Although the post-event gathering was cancelled, the occasion remained part of their November journey together.",
          "image": "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%281%29.webp",
          "creditLinks": [
            {
              "label": "@HyyNov_ – X",
              "href": "https://x.com/HyyNov_"
            },
            {
              "label": "@oombam_ch3 – Instagram",
              "href": "https://www.instagram.com/oombam_ch3/"
            }
          ],
          "detail": {
            "title": "Channel 3 Calendar 2027",
            "eyebrow": "17 NOVEMBER 2026",
            "narrativeParts": [
              "As the year drew closer to its end, Oom and Bam took part in Channel 3's annual calendar event at Maleenont Tower. Fans were able to follow the event through Ch3Thailand's Facebook livestream. Although the post-event gathering was cancelled, the occasion remained part of their November journey together."
            ],
            "creditLinks": [
              {
                "label": "@HyyNov_ – X",
                "href": "https://x.com/HyyNov_"
              },
              {
                "label": "@oombam_ch3 – Instagram",
                "href": "https://www.instagram.com/oombam_ch3/"
              }
            ],
            "galleries": {
              "pair": [
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%281%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2825%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2828%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2829%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2830%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2831%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2832%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2833%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2834%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2835%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2836%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2837%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2838%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2839%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2840%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2841%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2842%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2843%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2844%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2845%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2846%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2847%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2848%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2849%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2850%29.webp",
                "assets/images/2026/Nov/OB_CH3_Calendar2027/OB_CH3_Calendar2027%20%2851%29.webp"
              ]
            }
          }
        },
        {
          "date": "06 Nov",
          "title": "BEAUTRIUM 15th Anniversary (Ultramild)",
          "summary": "Bam joined BEAUTRIUM's 15th anniversary celebration with Ultramild at Siam Square. The public event marked her first scheduled appearance of the month, giving fans an opportunity to come together and show their support for her individual activities.",
          "image": "assets/images/2026/Nov/BAM_Beautrium/BAM_BEAUTRIUM%20%281%29.webp",
          "creditLinks": [
            {
              "label": "@HyyNov_ – X",
              "href": "https://x.com/HyyNov_"
            },
            {
              "label": "@oombam_ch3 – Instagram",
              "href": "https://www.instagram.com/oombam_ch3/"
            }
          ],
          "detail": {
            "title": "BEAUTRIUM 15th Anniversary (Ultramild)",
            "eyebrow": "06 NOVEMBER 2026",
            "narrativeParts": [
              "Bam joined BEAUTRIUM's 15th anniversary celebration with Ultramild at Siam Square. The public event marked her first scheduled appearance of the month, giving fans an opportunity to come together and show their support for her individual activities."
            ],
            "creditLinks": [
              {
                "label": "@HyyNov_ – X",
                "href": "https://x.com/HyyNov_"
              },
              {
                "label": "@oombam_ch3 – Instagram",
                "href": "https://www.instagram.com/oombam_ch3/"
              }
            ],
            "galleries": {
              "bam": [
                "assets/images/2026/Nov/BAM_Beautrium/BAM_BEAUTRIUM%20%281%29.webp",
                "assets/images/2026/Nov/BAM_Beautrium/BAM_BEAUTRIUM%20%282%29.webp",
                "assets/images/2026/Nov/BAM_Beautrium/BAM_BEAUTRIUM%20%283%29.webp",
                "assets/images/2026/Nov/BAM_Beautrium/BAM_BEAUTRIUM%20%284%29.webp",
                "assets/images/2026/Nov/BAM_Beautrium/BAM_BEAUTRIUM%20%285%29.webp",
                "assets/images/2026/Nov/BAM_Beautrium/BAM_BEAUTRIUM%20%286%29.webp",
                "assets/images/2026/Nov/BAM_Beautrium/BAM_BEAUTRIUM%20%287%29.webp"
              ]
            }
          }
        }
      ]
    },
    {
      key: "october",
      eyebrow: "OCTOBER 2026",
      title: "Another Month in Bloom",
      intro: 'October unfolds with new milestones, meaningful encounters, and moments worth remembering. From fashion and beauty spotlights to shared appearances, Oom and Bam continue to shine in their own ways. At the heart of it all, Bam’s birthday brings a celebration of kindness and giving through a special charity project. A month where individual journeys and shared moments come together, reminding us that every chapter has its own beautiful way of blooming.',
      image: "assets/images/2026/Oct/OB_Oct_2026.webp",
      alt: "Oom and Bam sharing a warm moment in October 2026",
      creditText: "Photo: @HyyNov_",
      creditHref: "https://x.com/HyyNov_",
      events: [
        {
        "date": "01 Oct",
        "title": "Shades of the Sky",
        "summary": "October began on a colorful note as Bam attended the opening of PLEATS PLEASE ISSEY MIYAKE's AZURE COLORS pop-up at Central Chidlom.",
        "image": "assets/images/2026/Oct/bam_pleats/Bam_Pleats%20%281%29.webp",
        "creditLinks": [
                {
                        "label": "@OomBam_CH3",
                        "href": "https://x.com/OomBam_CH3"
                },
                {
                        "label": "@HyyNov_",
                        "href": "https://x.com/HyyNov_"
                },
                {
                        "label": "@oombam_ch3",
                        "href": "https://www.instagram.com/oombam_ch3/"
                }
        ],
        "detail": {
                "title": "Shades of the Sky",
                "eyebrow": "01 OCTOBER 2026",
                "narrativeParts": [
                        "October began on a colorful note as Bam attended the opening of PLEATS PLEASE ISSEY MIYAKE's AZURE COLORS pop-up at Central Chidlom.",
                        "Inspired by the changing hues of the sky and clouds, the collection featured six shades, from pale white and soft blue to deep navy. The immersive space echoed this sense of lightness, highlighting the brand's signature pleats and fluid silhouettes.",
                        "Bam explored the collection firsthand, taking in the atmosphere and discovering her personal favorites. A refreshing start to October, marked by color, creativity, and her effortless charm."
                ],
                "galleries": {
                        "pair": [
                                "assets/images/2026/Oct/bam_pleats/Bam_Pleats%20%281%29.webp",
                                "assets/images/2026/Oct/bam_pleats/Bam_Pleats%20%282%29.webp",
                                "assets/images/2026/Oct/bam_pleats/Bam_Pleats%20%283%29.webp",
                                "assets/images/2026/Oct/bam_pleats/Bam_Pleats%20%284%29.webp",
                                "assets/images/2026/Oct/bam_pleats/Bam_Pleats%20%285%29.webp",
                                "assets/images/2026/Oct/bam_pleats/Bam_Pleats%20%286%29.webp",
                                "assets/images/2026/Oct/bam_pleats/Bam_Pleats%20%287%29.webp"
                        ]
                }
        }
},
        {
        "date": "08 Oct",
        "title": "A Birthday in Dior",
        "summary": "On October 8, Bam's birthday coincided with a special appearance for DIOR BEAUTY, bringing together a personal milestone and another moment in her growing journey through fashion and beauty.",
        "image": "assets/images/2026/Oct/bambday_dior/Bam_BDay_Dior%20%281%29.webp",
        "creditLinks": [
                {
                        "label": "@OomBam_CH3",
                        "href": "https://x.com/OomBam_CH3"
                },
                {
                        "label": "@HyyNov_",
                        "href": "https://x.com/HyyNov_"
                },
                {
                        "label": "@oombam_ch3",
                        "href": "https://www.instagram.com/oombam_ch3/"
                }
        ],
        "detail": {
                "title": "A Birthday in Dior",
                "eyebrow": "08 OCTOBER 2026",
                "narrativeParts": [
                        "On October 8, Bam's birthday coincided with a special appearance for DIOR BEAUTY, bringing together a personal milestone and another moment in her growing journey through fashion and beauty.",
                        "Through a live session on LINE @DIOR BEAUTY, Bam connected with viewers in a digital setting dedicated to the elegance and artistry associated with the French beauty house.",
                        "The occasion added another highlight to an already meaningful day. Between birthday wishes from fans and her professional commitments, October 8 became a celebration of both the person and the artist that so many have come to admire."
                ],
                "galleries": {
                        "pair": [
                                "assets/images/2026/Oct/bambday_dior/Bam_BDay_Dior%20%281%29.webp",
                                "assets/images/2026/Oct/bambday_dior/Bam_BDay_Dior%20%282%29.webp",
                                "assets/images/2026/Oct/bambday_dior/Bam_BDay_Dior%20%283%29.webp",
                                "assets/images/2026/Oct/bambday_dior/Bam_BDay_Dior%20%284%29.webp",
                                "assets/images/2026/Oct/bambday_dior/Bam_BDay_Dior%20%285%29.webp",
                                "assets/images/2026/Oct/bambday_dior/Bam_BDay_Dior%20%286%29.webp",
                                "assets/images/2026/Oct/bambday_dior/Bam_BDay_Dior%20%287%29.webp",
                                "assets/images/2026/Oct/bambday_dior/Bam_BDay_Dior%20%288%29.webp",
                                "assets/images/2026/Oct/bambday_dior/Bam_BDay_Dior%20%289%29.webp",
                                "assets/images/2026/Oct/bambday_dior/Bam_BDay_Dior%20%2810%29.webp",
                                "assets/images/2026/Oct/bambday_dior/Bam_BDay_Dior%20%2811%29.webp"
                        ]
                }
        }
},
        {
        "date": "10 Oct",
        "title": "A Celebration That Gives Back",
        "summary": "Some birthdays are remembered for the celebrations. Others leave something meaningful behind.",
        "image": "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%281%29.webp",
        "creditLinks": [
                {
                        "label": "@OomBam_CH3",
                        "href": "https://x.com/OomBam_CH3"
                },
                {
                        "label": "@HyyNov_",
                        "href": "https://x.com/HyyNov_"
                },
                {
                        "label": "@oombam_ch3",
                        "href": "https://www.instagram.com/oombam_ch3/"
                }
        ],
        "detail": {
                "title": "A Celebration That Gives Back",
                "eyebrow": "10 OCTOBER 2026",
                "narrativeParts": [
                        "Some birthdays are remembered for the celebrations. Others leave something meaningful behind.",
                        "On October 10, Bam marked her birthday through Bam's Heart to Hearts: Charity Project 2026, a community-centered initiative held at Anuban Thammasala in Bangkok. Rather than focusing solely on the festivities, the occasion brought together Bam, Oom, fellow actress PP, and supporters for a day dedicated to giving back.",
                        "One of the day's activities involved painting the school's walls, transforming an ordinary space through shared effort and creativity. It was a simple but meaningful gesture, reflecting the spirit of a birthday celebration that extended beyond gifts and greetings.",
                        "With Oom alongside Bam, the occasion became another memorable chapter in their shared journey. Beyond their appearances on screen, it offered a glimpse of how their connection with supporters can bring people together for something bigger than fandom.",
                        "A birthday celebrated not only with love, but through acts of kindness that could leave a lasting impression."
                ],
                "galleries": {
                        "pair": [
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%281%29.webp",
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%282%29.webp",
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%283%29.webp",
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%284%29.webp",
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%285%29.webp",
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%286%29.webp",
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%287%29.webp",
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%288%29.webp",
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%289%29.webp",
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%2810%29.webp",
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%2811%29.webp",
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%2812%29.webp",
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%2813%29.webp",
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%2814%29.webp",
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%2815%29.webp",
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%2816%29.webp",
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%2817%29.webp",
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%2818%29.webp",
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%2819%29.webp",
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%2820%29.webp",
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%2821%29.webp",
                                "assets/images/2026/Oct/HeartCharity/Bam_Heart_Charity%20%2822%29.webp"
                        ]
                }
        }
},
        {
        "date": "15 Oct",
        "image": "assets/images/2026/Oct/OB_Burberry_Winter.webp",
        "title": "OomBam · Burberry Winter 2026 Cocktail Event · Private",
        "summary": "October continued with another fashion engagement as Oom and Bam attended the private Burberry Winter 2026 Cocktail Event.",
        "detail": {
                "title": "An Evening of British Elegance",
                "narrativeParts": [
                        "October continued with another fashion engagement as Oom and Bam attended the private Burberry Winter 2026 Cocktail Event.",
                        "The occasion brought the pair into the world of the iconic British fashion house, known for its heritage outerwear, signature checks, and contemporary interpretations of classic British style.",
                        "Set against the backdrop of Burberry's winter fashion presentation, the evening represented a different side of Oom and Bam's October appearances, moving from the warmth of community celebrations to the refined atmosphere of a private fashion gathering.",
                        "Together, their appearance added another entry to an October filled with varied experiences, from individual brand engagements to meaningful moments shared side by side."
                ],
                "stories": [
                        {
                                "label": "Oom’s IG Story",
                                "source": "@oomeisaya",
                                "sourceHref": "https://www.instagram.com/oomeisaya/",
                                "url": "https://x.com/OomBamSocietyPH/status/2110696083664064725?s=20"
                        },
                        {
                                "label": "Bam’s IG Story",
                                "source": "@bbam_s",
                                "sourceHref": "https://www.instagram.com/bbam_s/",
                                "url": "https://x.com/OomBamSocietyPH/status/2110696577891529117?s=20"
                        },
                        {
                                "label": "oombam_ch3 IG Story",
                                "source": "@oombam_ch3",
                                "sourceHref": "https://www.instagram.com/oombam_ch3/",
                                "url": "https://x.com/OomBamSocietyPH/status/2110699764102865344?s=20"
                        },
                        {
                                "label": "oombam_ch3 IG Story",
                                "source": "@oombam_ch3",
                                "sourceHref": "https://www.instagram.com/oombam_ch3/",
                                "url": "https://x.com/OomBamSocietyPH/status/2110732249683595347?s=20"
                        },
                        {
                                "label": "Oom’s IG Story",
                                "source": "@oomeisaya",
                                "sourceHref": "https://www.instagram.com/oomeisaya/",
                                "url": "https://x.com/OomBamSocietyPH/status/2110744944696828384?s=20"
                        },
                        {
                                "label": "oombam_ch3 IG Story",
                                "source": "@oombam_ch3",
                                "sourceHref": "https://www.instagram.com/oombam_ch3/",
                                "url": "https://x.com/OomBamSocietyPH/status/2110752647028564126?s=20"
                        },
                        {
                                "label": "oombam_ch3 IG Story",
                                "source": "@oombam_ch3",
                                "sourceHref": "https://www.instagram.com/oombam_ch3/",
                                "url": "https://x.com/OomBamSocietyPH/status/2110752752418824495?s=20"
                        },
                        {
                                "label": "Bam’s IG Story",
                                "source": "@bbam_s",
                                "sourceHref": "https://www.instagram.com/bbam_s/",
                                "url": "https://x.com/OomBamSocietyPH/status/2110933119805341851?s=20"
                        }
                ]
        }
},

      ]
    },
    {
      key: "september",
      eyebrow: "SEPTEMBER 2026",
      title: "Under the Same Spotlight",
      intro: "A month of shared appearances, from awards nights and a world premiere to meaningful celebrations and a charity concert.",
      note: "Under the Same Spotlight ♡",
      image: "assets/images/2026/September/OB_September_2026.jpg",
      alt: "OomBam during September 2026 activities",
      creditText: "Photo: @OomBam_CH3",
      creditHref: "https://x.com/OomBam_CH3",
      events: [
        {
                "date": "03 Sep",
                "title": "Y Entertainment Awards 2026",
                "summary": "A night celebrating talent and creativity as Oom and Bam joined the entertainment industry at the Entertain Awards 2026, marking another shared appearance in their journey.",
                "image": "assets/images/2026/September/YEntAwards/OB_Y%20AWARDS%202026%20%281%29.webp",
                "imageAlt": "Oom and Bam at Y Entertainment Awards 2026, September 2026",
                "detail": {
                        "eyebrow": "03 SEPTEMBER 2026",
                        "title": "Y Entertainment Awards 2026",
                        "narrative": "A night celebrating talent and creativity as Oom and Bam joined the entertainment industry at the Entertain Awards 2026, marking another shared appearance in their journey.",
                        "note": "Under the Same Spotlight ♡",
                        "creditText": "Photos: @HyyNov_ · @oombam_ch3",
                        "creditHref": "https://x.com/HyyNov_",
                        "creditLinks": [{ label: "@HyyNov_", href: "https://x.com/HyyNov_" }, { label: "@oombam_ch3", href: "https://www.instagram.com/oombam_ch3/" }],
                        "galleries": {
                                "pair": [
                                        "assets/images/2026/September/YEntAwards/OB_Y%20AWARDS%202026%20%281%29.webp",
                                        "assets/images/2026/September/YEntAwards/OB_Y%20AWARDS%202026%20%282%29.webp",
                                        "assets/images/2026/September/YEntAwards/OB_Y%20AWARDS%202026%20%283%29.webp",
                                        "assets/images/2026/September/YEntAwards/OB_Y%20AWARDS%202026%20%284%29.webp",
                                        "assets/images/2026/September/YEntAwards/OB_Y%20AWARDS%202026%20%285%29.webp"
                                ]
                        }
                }
        },
        {
                "date": "12 Sep",
                "title": "MChoice & Mint Awards 2026",
                "summary": "Another memorable evening for OomBam as they stepped into the spotlight at the Mchoice & Mint Awards, sharing another milestone in a year filled with new experiences and opportunities.",
                "image": "assets/images/2026/September/MintAwards/OB_MINTAWARDS%202026%20%281%29.webp",
                "imageAlt": "Oom and Bam at MChoice & Mint Awards 2026, September 2026",
                "detail": {
                        "eyebrow": "12 SEPTEMBER 2026",
                        "title": "MChoice & Mint Awards 2026",
                        "narrative": "Another memorable evening for OomBam as they stepped into the spotlight at the Mchoice & Mint Awards, sharing another milestone in a year filled with new experiences and opportunities.",
                        "note": "Under the Same Spotlight ♡",
                        "creditText": "Photos: @HyyNov_ · @oombam_ch3",
                        "creditHref": "https://x.com/HyyNov_",
                        "creditLinks": [{ label: "@HyyNov_", href: "https://x.com/HyyNov_" }, { label: "@oombam_ch3", href: "https://www.instagram.com/oombam_ch3/" }],
                        "galleries": {
                                "pair": [
                                        "assets/images/2026/September/MintAwards/OB_MINTAWARDS%202026%20%281%29.webp",
                                        "assets/images/2026/September/MintAwards/OB_MINTAWARDS%202026%20%282%29.webp",
                                        "assets/images/2026/September/MintAwards/OB_MINTAWARDS%202026%20%283%29.webp",
                                        "assets/images/2026/September/MintAwards/OB_MINTAWARDS%202026%20%284%29.webp"
                                ]
                        }
                }
        },
        {
                "date": "18 Sep",
                "title": "The Touch Preventive Blueprint",
                "summary": "Oom and Bam came together for The Touch Preventive Blueprint, adding another special appearance to their September calendar and another memory for fans to treasure.",
                "image": "assets/images/2026/September/TTPB/OB_TTPB%20%281%29.webp",
                "imageAlt": "Oom and Bam at The Touch Preventive Blueprint, September 2026",
                "detail": {
                        "eyebrow": "18 SEPTEMBER 2026",
                        "title": "The Touch Preventive Blueprint",
                        "narrative": "Oom and Bam came together for The Touch Preventive Blueprint, adding another special appearance to their September calendar and another memory for fans to treasure.",
                        "note": "Under the Same Spotlight ♡",
                        "creditText": "Photos: @oombam_ch3",
                        "creditHref": "https://www.instagram.com/oombam_ch3/",
                        "creditLinks": [{ label: "@oombam_ch3", href: "https://www.instagram.com/oombam_ch3/" }],
                        "galleries": {
                                "pair": [
                                        "assets/images/2026/September/TTPB/OB_TTPB%20%281%29.webp",
                                        "assets/images/2026/September/TTPB/OB_TTPB%20%282%29.webp",
                                        "assets/images/2026/September/TTPB/OB_TTPB%20%283%29.webp",
                                        "assets/images/2026/September/TTPB/OB_TTPB%20%284%29.webp"
                                ]
                        }
                }
        },
        {
                "date": "28 Sep",
                "title": "Gala World Premiere",
                "summary": "OomBam graced the World Premiere Gala, bringing their signature elegance to another shared appearance and adding a beautiful chapter to September’s collection of memories.",
                "image": "assets/images/2026/September/GalaWorldPremiere/OB_GALA%20PREMIERE%20%281%29.webp",
                "imageAlt": "Oom and Bam at Gala World Premiere, September 2026",
                "detail": {
                        "eyebrow": "28 SEPTEMBER 2026",
                        "title": "Gala World Premiere",
                        "narrative": "OomBam graced the World Premiere Gala, bringing their signature elegance to another shared appearance and adding a beautiful chapter to September’s collection of memories.",
                        "note": "Under the Same Spotlight ♡",
                        "creditText": "Photos: @HyyNov_ · @oombam_ch3",
                        "creditHref": "https://x.com/HyyNov_",
                        "creditLinks": [{ label: "@HyyNov_", href: "https://x.com/HyyNov_" }, { label: "@oombam_ch3", href: "https://www.instagram.com/oombam_ch3/" }],
                        "galleries": {
                                "pair": [
                                        "assets/images/2026/September/GalaWorldPremiere/OB_GALA%20PREMIERE%20%281%29.webp",
                                        "assets/images/2026/September/GalaWorldPremiere/OB_GALA%20PREMIERE%20%282%29.webp",
                                        "assets/images/2026/September/GalaWorldPremiere/OB_GALA%20PREMIERE%20%283%29.webp"
                                ]
                        }
                }
        },
        {
                "date": "30 Sep",
                "title": "Nineentertain 24th Anniversary Charity Concert",
                "summary": "Closing September with a meaningful celebration, Oom and Bam joined the Nineentertain 24th Anniversary Charity Concert, bringing the month to a close with a shared moment dedicated to entertainment and giving.",
                "image": "assets/images/2026/September/9EntParagon/OB_9ENT%20PARAGON%20%281%29.webp",
                "imageAlt": "Oom and Bam at Nineentertain 24th Anniversary Charity Concert, September 2026",
                "detail": {
                        "eyebrow": "30 SEPTEMBER 2026",
                        "title": "Nineentertain 24th Anniversary Charity Concert",
                        "narrative": "Closing September with a meaningful celebration, Oom and Bam joined the Nineentertain 24th Anniversary Charity Concert, bringing the month to a close with a shared moment dedicated to entertainment and giving.",
                        "note": "Under the Same Spotlight ♡",
                        "creditText": "Photos: @HyyNov_ · @oombam_ch3",
                        "creditHref": "https://x.com/HyyNov_",
                        "creditLinks": [{ label: "@HyyNov_", href: "https://x.com/HyyNov_" }, { label: "@oombam_ch3", href: "https://www.instagram.com/oombam_ch3/" }],
                        "galleries": {
                                "pair": [
                                        "assets/images/2026/September/9EntParagon/OB_9ENT%20PARAGON%20%281%29.webp",
                                        "assets/images/2026/September/9EntParagon/OB_9ENT%20PARAGON%20%282%29.webp",
                                        "assets/images/2026/September/9EntParagon/OB_9ENT%20PARAGON%20%283%29.webp",
                                        "assets/images/2026/September/9EntParagon/OB_9ENT%20PARAGON%20%284%29.webp"
                                ]
                        }
                }
        }
]
    },
    {
      key: "august",
      eyebrow: "AUGUST 2026",
      title: "OomBam Goes International",
      intro: "August became a month of wider visibility and shared milestones for OomBam. From the playful energy of Girls Cup, to the international spotlight of Weibo Gala 2026, and their first Shanghai fansign, the month reflected both their growing presence as a pair and their expanding connection with fans beyond Thailand.",
      note: "Different stages. Same OomBam ♡",
      image: "assets/images/2026/August/OB_Aug_2026.jpg",
      alt: "OomBam during August 2026 activities",
      creditText: "Photo: @dewy_photo",
      creditHref: "https://www.instagram.com/dewy_photo?utm_source=ig_web_button_share_sheet&igsi=ZDNlZDc0MzIxNw==",
      events: [
        {
          date: "01 Aug",
          title: "Girls Cup Presented by MAMA",
          summary: "Oom and Bam joined the Girls Cup on opposing teams, bringing playful rivalry and their familiar chemistry into a lively shared event.",
          image: "assets/images/2026/August/GirlsCup/OB_GirlsCup_2026%20%283%29.jpg",
          imageAlt: "Oom and Bam at Girls Cup Presented by MAMA on August 1, 2026",
          imagePosition: "center center",
          creditText: "Photo: @dewy_photo",
          creditHref: "https://www.instagram.com/dewy_photo?utm_source=ig_web_button_share_sheet&igsi=ZDNlZDc0MzIxNw==",
          detail: {
            eyebrow: "01 AUGUST 2026",
            title: "Girls Cup Presented by MAMA",
            narrative: "Girls Cup opened August on a bright, energetic note for OomBam. Taking part on opposite teams — Oom with Team Mint and Bam with Team Peach — they brought playful rivalry and their natural chemistry into a more spontaneous setting. The event gave fans a fun look at their dynamic beyond formal promotional appearances and became a memorable shared moment to start the month.",
            narrativeParts: [
              "Girls Cup opened August on a bright, energetic note for OomBam. Taking part on opposite teams — Oom with Team Mint and Bam with Team Peach — they brought playful rivalry and their natural chemistry into a more spontaneous setting.",
              "The event gave fans a fun look at their dynamic beyond formal promotional appearances and became a memorable shared moment to start the month."
            ],
            note: "Playful rivals. Same OomBam ♡",
            galleries: {
              pair: [
                "assets/images/2026/August/GirlsCup/OB_GirlsCup_2026%20%283%29.jpg",
                "assets/images/2026/August/GirlsCup/OB_GirlsCup_2026%20%281%29.jpg",
                "assets/images/2026/August/GirlsCup/OB_GirlsCup_2026%20%282%29.jpg",
                "assets/images/2026/August/GirlsCup/OB_GirlsCup_2026%20%284%29.jpg",
                "assets/images/2026/August/GirlsCup/OB_GirlsCup_2026%20%288%29.jpg"
              ],
              oom: [
                "assets/images/2026/August/GirlsCup/GirlsCup_Oom_Solo%20%281%29.jpg",
                "assets/images/2026/August/GirlsCup/GirlsCup_Oom_Solo%20%282%29.jpg",
                "assets/images/2026/August/GirlsCup/GirlsCup_Oom_Solo%20%283%29.jpg",
                "assets/images/2026/August/GirlsCup/GirlsCup_Oom_Solo%20%284%29.jpg",
                "assets/images/2026/August/GirlsCup/GirlsCup_Oom_Solo%20%285%29.jpg",
                "assets/images/2026/August/GirlsCup/GirlsCup_Oom_Solo%20%286%29.jpg",
                "assets/images/2026/August/GirlsCup/GirlsCup_Oom_Solo%20%288%29.jpg",
                "assets/images/2026/August/GirlsCup/GirlsCup_Oom_Solo%20%289%29.jpg",
                "assets/images/2026/August/GirlsCup/GirlsCup_Oom_Solo%20%2810%29.jpg",
                "assets/images/2026/August/GirlsCup/GirlsCup_Oom_Solo%20%2811%29.jpg",
                "assets/images/2026/August/GirlsCup/GirlsCup_Oom_Solo%20%2812%29.jpg",
                "assets/images/2026/August/GirlsCup/GirlsCup_Oom_Solo%20%2813%29.jpg",
                "assets/images/2026/August/GirlsCup/GirlsCup_Oom_Solo%20%2814%29.jpg",
                "assets/images/2026/August/GirlsCup/GirlsCup_Oom_Solo%20%2815%29.jpg"
              ],
              bam: [
                "assets/images/2026/August/GirlsCup/Girlscup_Bam_Solo%20%281%29.jpg",
                "assets/images/2026/August/GirlsCup/Girlscup_Bam_Solo%20%282%29.jpg",
                "assets/images/2026/August/GirlsCup/Girlscup_Bam_Solo%20%283%29.jpg"
              ]
            }
          }
        },
        {
          date: "08 Aug",
          title: "Weibo Gala 2026 • Cultural Communication Night",
          summary: "The defining August highlight and a major international visibility milestone."
        },
        {
          date: "15 Aug",
          title: "1st Fansign in Shanghai",
          summary: "OomBam met fans in Shanghai for their first fansign in the city, extending their post-Fulfill journey overseas.",
          image: "assets/images/2026/August/Shanghai_FM/OB_Aug_Fansign_Shanghai.jpg",
          imageAlt: "Oom and Bam at their first fansign in Shanghai in August 2026",
          creditText: "Photos: @OomBam_CH3 / @HyyNov_ · fan photos used with permission",
          creditHref: "https://x.com/OomBam_CH3?s=20",
          creditLinks: [
            { label: "@OomBam_CH3", href: "https://x.com/OomBam_CH3?s=20" },
            { label: "@HyyNov_", href: "https://x.com/HyyNov_?s=20" }
          ],
          creditSuffix: " · fan photos used with permission",
          detail: {
            eyebrow: "15 AUGUST 2026",
            title: "OomBam 1st Fansign in Shanghai",
            narrativeParts: [
              "OomBam held their first fansign in Shanghai on August 15, 2026, bringing the Thai GL duo together with fans for a special signing and interaction event after Fulfill.",
              "Beyond the formal activities, fans celebrated Oom and Bam’s playful exchanges, smiles and comfortable dynamic — another overseas moment reflecting their growing international reach."
            ],
            note: "So happy, so fulfilled — Shanghai ♡",
            galleries: { pair: [
              "assets/images/2026/August/Shanghai_FM/OB_Aug_Fansign_Shanghai.jpg",
              "assets/images/2026/August/Shanghai_FM/OB_Aug_Fansign_Shanghai_2.jpg",
              "assets/images/2026/August/Shanghai_FM/OB_Aug_Fansign_Shanghai_3.jpg",
              "assets/images/2026/August/Shanghai_FM/OB_Aug_Fansign_Shanghai_4.jpg",
              "assets/images/2026/August/Shanghai_FM/OB_Aug_Fansign_Shanghai_5.jpg",
              "assets/images/2026/August/Shanghai_FM/OB_Aug_Fansign_Shanghai_6.jpg",
              "assets/images/2026/August/Shanghai_FM/OB_Aug_Fansign_Shanghai_7.jpg",
              "assets/images/2026/August/Shanghai_FM/OB_Aug_Fansign_Shanghai_8.jpg"
            ] }
          }
        }
      ]
    },
    {
      key: "july",
      eyebrow: "JULY 2026",
      title: "Blooming With You",
      intro: "July shifted the focus toward fandom and shared memories, with a photobook-centered month that let fans celebrate OomBam in person.",
      note: "Same people. More memories ♡",
      image: "assets/images/2026/July/OB_July_2026.jpeg",
      alt: "OomBam during July 2026 activities",
      creditText: "Scan: emjoy · Blooming With You Photobook · @oombam_ch3",
      creditHref: "https://www.instagram.com/oombam_ch3",
      events: [
        {
          date: "11 Jul",
          title: "Blooming With You Photobook Launch & Fan Sign",
          summary: "OomBam's first fan sign together turned their first official photobook into a warm, close-up celebration with Blossoms.",
          image: "assets/images/2026/July/BWYP_Launch/OB_BWYP_FanSign.webp",
          imageAlt: "Oom and Bam at the Blooming With You Photobook Launch and Fan Sign",
          imagePosition: "center center",
          creditText: "Photo: @OomBam_CH3",
          creditHref: "https://x.com/OomBam_CH3",
          creditLinks: [{ label: "@OomBam_CH3", href: "https://x.com/OomBam_CH3" }],
          detail: {
            eyebrow: "11 JULY 2026",
            title: "Blooming With You Photobook Launch & Fan Sign",
            narrativeParts: [
              "The OOMBAM ‘Blooming With You’ Photobook Launch and Fan Sign was their first fan sign, held on July 11, 2026, at the 8th floor of Maleenont Tower 2 in Bangkok. It brought Oom Eisaya and Bam Saralee together with fans for a close-up celebration of their first official photobook.",
              "Oom and Bam came on stage to cheers from fans, talked and interacted throughout the event, and spent the main fan-sign session signing photobooks and chatting with fans individually.",
              "Lucky draws and Polaroid giveaways added to the celebration, while OomBam surprised everyone by singing ‘แนะนำให้เป็นแฟนเรา’ (Recommend Being My Girlfriend) together. The day closed with photos with fans — a fitting final memory for their first fan sign together."
            ],
            note: "Their first fan sign — blooming together with Blossoms 🌷",
            galleries: { pair: [
              "assets/images/2026/July/BWYP_Launch/OB_BWYP_FanSign.webp",
              "assets/images/2026/July/BWYP_Launch/OB_BWYP_FanSign_2.webp",
              "assets/images/2026/July/BWYP_Launch/OB_BWYP_FanSign_3.webp",
              "assets/images/2026/July/BWYP_Launch/OB_BWYP_FanSign_4.webp",
              "assets/images/2026/July/BWYP_Launch/OB_BWYP_Launch.webp",
              "assets/images/2026/July/BWYP_Launch/OB_BWYP_Launch_2.webp"
            ] }
          }
        },
        {
          date: "21 Jul",
          title: "Thailand Content Market",
          summary: "A memorable industry day of warm smiles, conversations and OomBam chemistry within Thailand's creative entertainment scene.",
          image: "assets/images/2026/July/Thai_Con_Mar/OB_Thai_Con_Mar.webp",
          imageAlt: "Oom and Bam at Thailand Content Market",
          imagePosition: "center center",
          creditText: "Photo: @OomBam_CH3",
          creditHref: "https://x.com/OomBam_CH3",
          creditLinks: [{ label: "@OomBam_CH3", href: "https://x.com/OomBam_CH3" }],
          detail: {
            eyebrow: "21 JULY 2026",
            title: "OomBam at Thailand Content Market",
            narrativeParts: [
              "A memorable day filled with excitement, warm smiles, and inspiring conversations as Oom Eisaya and Bam Saralee brought their wonderful chemistry to the Thailand Content Market. 💙💖",
              "OomBam joined the event to celebrate Thailand’s creative entertainment industry and connect with fans and industry guests. From sharing their experiences and discussing their work to creating sweet and playful moments together, they made the event even more special. 🥹✨",
              "Their natural chemistry, genuine friendship, and passion for their projects shone throughout the day, giving fans plenty of unforgettable moments to treasure. OomBam once again proved that wherever they go, they bring warmth, joy, and a little bit of magic with them. 🌟💕"
            ],
            note: "Creative conversations. Familiar chemistry. ✨",
            galleries: { pair: [
              "assets/images/2026/July/Thai_Con_Mar/OB_Thai_Con_Mar.webp",
              "assets/images/2026/July/Thai_Con_Mar/OB_Thai_Con_Mar_2.webp",
              "assets/images/2026/July/Thai_Con_Mar/OB_Thai_Con_Mar_3.webp",
              "assets/images/2026/July/Thai_Con_Mar/OB_Thai_Con_Mar_4.webp",
              "assets/images/2026/July/Thai_Con_Mar/OB_Thai_Con_Mar_5.webp",
              "assets/images/2026/July/Thai_Con_Mar/OB_Thai_Con_Mar_6.webp"
            ] }
          }
        },
        {
          date: "30 Jul",
          title: "JAEW SAEB FUR X OOMBAM",
          summary: "Alive Park Hall, Future Park — delicious food, playful teasing and another wonderfully chaotic OomBam day.",
          image: "assets/images/2026/July/Jaew_Saeb_Fur/OB_Jaew_Saeb_Fur.webp",
          imageAlt: "Oom and Bam at JAEW SAEB FUR X OOMBAM at Alive Park Hall, Future Park",
          imagePosition: "center center",
          creditText: "Photo: @OomBam_CH3",
          creditHref: "https://x.com/OomBam_CH3",
          creditLinks: [{ label: "@OomBam_CH3", href: "https://x.com/OomBam_CH3" }],
          detail: {
            eyebrow: "30 JULY 2026 · ALIVE PARK HALL, FUTURE PARK",
            title: "Jaew Saeb Fur x OomBam",
            narrativeParts: [
              "A day full of delicious food, laughter, playful teasing, and of course… OomBam being OomBam. 💙💖",
              "On July 30, Oom Eisaya and Bam Saralee brought their irresistible chemistry to JAEW SAEB FUR, turning a food event into another unforgettable OomBam moment. From tasting delicious dishes and joking around with each other to sharing laughs with fans, the whole event was filled with so many cute and chaotic moments. 🥹✨",
              "And the surprises didn’t stop there! OomBam also gave fans exciting updates about their second series, while teasing what’s coming next for them. 👀💕",
              "Definitely one of those days where the food was saeb, but OomBam was even more saeb. 😂🌶️💐 Thank you for another beautiful memory, OomBam. Until the next adventure! 🤍"
            ],
            note: "#JAEWSAEBFURXOOMBAM",
            galleries: { pair: [
              "assets/images/2026/July/Jaew_Saeb_Fur/OB_Jaew_Saeb_Fur.webp",
              "assets/images/2026/July/Jaew_Saeb_Fur/OB_Jaew_Saeb_Fur_2.webp",
              "assets/images/2026/July/Jaew_Saeb_Fur/OB_Jaew_Saeb_Fur_3.webp"
            ] }
          }
        }
      ]
    },
    {
      key: "june",
      eyebrow: "JUNE 2026",
      title: "Closing One Chapter",
      intro: "June carried OomBam through the closing stretch of Fulfill, balancing official content, shared appearances, and the finale that defined the month.",
      note: "One chapter closes. The journey continues ♡",
      image: "assets/images/2026/June/OB_June_2026.jpg",
      alt: "OomBam during June 2026 activities",
      creditText: "Photo: @dewy_photo",
      creditHref: "https://www.instagram.com/dewy_photo?utm_source=ig_web_button_share_sheet&igsi=ZDNlZDc0MzIxNw==",
      events: [
        {
          date: "05 Jun",
          title: "Fulfill Press Tour",
          summary: "OomBam connected with media as Fulfill approached its final episode.",
          image: "assets/images/2026/June/fullfill_PRT/OB_fullfill_PRT.jpg",
          imageAlt: "Oom and Bam during the Fulfill press tour in June 2026",
          creditText: "Photo: @OomBam_CH3",
          creditHref: "https://x.com/OomBam_CH3?s=20",
          creditLinks: [{ label: "@OomBam_CH3", href: "https://x.com/OomBam_CH3?s=20" }],
          detail: {
            eyebrow: "05 JUNE 2026",
            title: "Fulfill Press Tour",
            narrativeParts: [
              "Oom Eisaya and Bam Saralee took part in the Fulfill Press Tour in June 2026 as their first GL series together approached its final episode.",
              "Across appearances with Thairath Ent., Khaosod Live, Channel 3’s ข่าวสามสี and SUDSAPDA LIVE, they reflected on working on Fulfill and shared their appreciation for one another as on-screen partners."
            ],
            note: "One story, told from many stages ♡",
            galleries: { pair: [
              "assets/images/2026/June/fullfill_PRT/OB_fullfill_PRT.jpg",
              "assets/images/2026/June/fullfill_PRT/OB_fullfill_PRT_2.jpg",
              "assets/images/2026/June/fullfill_PRT/OB_fullfill_PRT_3.jpg",
              "assets/images/2026/June/fullfill_PRT/OB_fullfill_PRT_4.jpg"
            ] }
          }
        },
        {
          date: "09 Jun",
          title: "CH3 Thailand Content",
          summary: "OomBam joined their Fulfill co-stars for playful Channel 3 and 3Plus content.",
          image: "assets/images/2026/June/Thai_Content/OB_Thai_Content.jpg",
          imageAlt: "Oom and Bam in Channel 3 Thailand content with the Fulfill cast",
          creditText: "Photo: @OomBam_CH3",
          creditHref: "https://x.com/OomBam_CH3?s=20",
          creditLinks: [{ label: "@OomBam_CH3", href: "https://x.com/OomBam_CH3?s=20" }],
          detail: {
            eyebrow: "09 JUNE 2026",
            title: "CH3 Thailand Content",
            narrativeParts: [
              "OomBam joined their fellow Fulfill: The Series cast members for a fun CH3Thailand and 3Plus feature in June 2026.",
              "Playful activities and interactive games highlighted the cast’s easy dynamic and offered another look at Oom and Bam together beyond their roles in the series."
            ],
            note: "Off screen, still in sync ♡",
            galleries: { pair: [
              "assets/images/2026/June/Thai_Content/OB_Thai_Content.jpg",
              "assets/images/2026/June/Thai_Content/OB_Thai_Content_2.jpg"
            ] }
          }
        },
        {
          date: "12 Jun",
          title: "Fulfill Final Episode",
          summary: "The sold-out finale celebration brought OomBam and Blossoms together at SiamPic Hall.",
          image: "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%281%29.webp",
          imageAlt: "Oom and Bam at the Fulfill Final Episode event in June 2026",
          creditText: "Photos: @oombam_ch3 · @oomeisaya · @bbam_s",
          creditHref: "https://www.instagram.com/oombam_ch3/",
          creditLinks: [
            { label: "@oombam_ch3", href: "https://www.instagram.com/oombam_ch3/" },
            { label: "@oomeisaya", href: "https://www.instagram.com/oomeisaya/" },
            { label: "@bbam_s", href: "https://www.instagram.com/bbam_s/" }
          ],
          detail: {
            eyebrow: "12 JUNE 2026",
            title: "Fulfill Final Episode with OomBam",
            narrativeParts: [
              "OomBam celebrated the finale of Fulfill: The Series at SiamPic Hall, Siam Square One. The sold-out event brought OomBam and Blossoms together to watch the final episode and celebrate the closing chapter of their first GL series together.",
              "The gathering featured a special show, exclusive talk, interactive games and fan activities, alongside Group Photo and all-seat Hi-Bye benefits — a fitting shared celebration of the Fulfill journey."
            ],
            note: "One chapter closes. The journey continues ♡",
            galleries: { pair: [
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%281%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%282%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%283%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%284%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%285%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%286%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%287%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%288%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%289%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2810%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2811%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2812%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2813%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2814%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2815%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2816%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2817%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2818%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2819%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2820%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2821%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2822%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2823%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2824%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2825%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2826%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2827%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2828%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2829%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2830%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2831%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2832%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2833%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2834%29.webp",
              "assets/images/2026/June/Fulfill_Final/OB_FulFill_Final%20%2835%29.webp"
            ] }
          }
        },
        {
          date: "16 Jun",
          title: "ARMCHAIR Feature",
          summary: "A relaxed conversation gave viewers a closer look at OomBam’s natural exchanges beyond Fulfill.",
          image: "assets/images/2026/June/Armchair/OB_armchair.jpg",
          imageAlt: "Oom and Bam during the ARMCHAIR feature in June 2026",
          creditText: "Photo: @OomBam_CH3",
          creditHref: "https://x.com/OomBam_CH3?s=20",
          creditLinks: [{ label: "@OomBam_CH3", href: "https://x.com/OomBam_CH3?s=20" }],
          detail: {
            eyebrow: "16 JUNE 2026",
            title: "OomBam on ARMCHAIR",
            narrativeParts: [
              "Oom Eisaya and Bam Saralee appeared in ARMCHAIR’s ‘คุยเล่นเอาจริง’ EP.31 on June 16, 2026.",
              "The relaxed conversation let the two actresses share stories and candid moments from their experiences together, giving viewers a closer look at their playful dynamic beyond Ai-Oon and Pa-Fun."
            ],
            note: "Candid conversations, familiar chemistry ♡",
            galleries: { pair: ["assets/images/2026/June/Armchair/OB_armchair.jpg"] }
          }
        }
      ]
    },
    {
      key: "may",
      eyebrow: "MAY 2026",
      title: "From the Screen to the Fans",
      intro: "May expanded OomBam’s reach through fan-facing appearances and shared public events, led by a major international milestone in Taipei.",
      note: "From the screen to the fans ♡",
      image: "assets/images/2026/May/OB_May_2026.jpg",
      alt: "OomBam during May 2026 activities",
      creditText: "Photo: @jzornphotoholic",
      creditHref: "https://www.instagram.com/jzornphotoholic?utm_source=ig_web_button_share_sheet&igsi=ZDNlZDc0MzIxNw==",
      events: [
        {
          date: "06 May",
          title: "OomBam 1st Fan Meeting in Taipei",
          summary: "OomBam’s first Taipei fan meeting brought the duo together with fans during Fulfill’s broadcast run.",
        // v20.11.1 verified repository paths from GitHub screenshots
          image: "assets/images/2026/May/Taipei_FM/Ob_Taipei_FM.jpg",
          imageAlt: "Oom and Bam at their first fan meeting in Taipei in May 2026",
          creditText: "Photo: @OomBam_CH3",
          creditHref: "https://x.com/OomBam_CH3?s=20",
          creditLinks: [{ label: "@OomBam_CH3", href: "https://x.com/OomBam_CH3?s=20" }],
          detail: {
            eyebrow: "06 MAY 2026",
            title: "OomBam 1st Fan Meeting in Taipei",
            narrativeParts: [
              "OomBam held their first fan meeting in Taipei in May 2026, bringing the duo together with fans while Fulfill: The Series was still airing.",
              "The event centered on fan interaction and shared moments with Oom and Bam, adding an early international milestone to their journey as a pair."
            ],
            note: "From the screen to Taipei ♡",
            galleries: { pair: [
              "assets/images/2026/May/Taipei_FM/Ob_Taipei_FM.jpg",
              "assets/images/2026/May/Taipei_FM/Ob_Taipei_FM_2.jpg",
              "assets/images/2026/May/Taipei_FM/Ob_Taipei_FM_3.jpg"
            ] }
          }
        },
        {
          date: "08 May",
          title: "Fulfill EP03 Promotion",
          summary: "Shared promotional activities kept the series and pairing highly visible during the core broadcast stretch."
        },
        {
          date: "14 May",
          title: "Tres Cherie POEM x CHERRY KHEMUPSORN",
          summary: "A joint appearance around the TRÈS CHÉRIE collection, where fashion and sustainability shared the spotlight.",
          image: "assets/images/2026/May/PoemCherry/Oom_Poem_Cherry.jpg",
          imageAlt: "Oom and Bam at the POEM x Cherry Khemupsorn TRÈS CHÉRIE event",
          creditText: "Photo: @OomBam_CH3",
          creditHref: "https://x.com/OomBam_CH3?s=20",
          creditLinks: [{ label: "@OomBam_CH3", href: "https://x.com/OomBam_CH3?s=20" }],
          detail: {
            eyebrow: "14 MAY 2026",
            title: "TRÈS CHÉRIE — POEM x Cherry Khemupsorn",
            narrativeParts: [
              "OomBam appeared at the TRÈS CHÉRIE showcase from POEM and Cherry Khemupsorn, a collection built around sustainable fashion, deadstock fabrics, Thai textiles and timeless design.",
              "The appearance gave the month another shared public moment beyond Fulfill promotions, placing Oom and Bam in a fashion-focused setting together."
            ],
            note: "A shared moment in fashion ♡",
            galleries: { pair: [
              "assets/images/2026/May/PoemCherry/Oom_Poem_Cherry.jpg",
              "assets/images/2026/May/PoemCherry/Bam_Poem_Cherry.jpg"
            ] }
          }
        },
        {
          date: "19 May",
          title: "Paragon Cineplex Pair Event",
          summary: "Another shared public event that brought OomBam directly to fans in a cinema setting."
        }
      ]
    },
    {
      key: "april",
      eyebrow: "APRIL 2026",
      title: "The Fulfill Era Begins",
      intro: "April marked the opening chapter of OomBam’s 2026 journey — moving from introductions and teasers into the official premiere era of Fulfill.",
      note: "Same people. More memories ♡",
      image: "assets/images/2026/April/OB_April_2026.jpg",
      alt: "OomBam during April 2026 activities",
      creditText: "Photo: @jzornphotoholic",
      creditHref: "https://www.instagram.com/jzornphotoholic?utm_source=ig_web_button_share_sheet&igsi=ZDNlZDc0MzIxNw==",
      events: [
        {
          "date": "21 Apr",
          "title": "Fulfill: Official Worship & Promotion",
          "summary": "Oom and Bam brought the world of Fulfill closer to fans through Channel 3’s promotional content, introducing the newlywed journey of Ai-Oon and Pafun. From their marriage certificate reveal to playful wedding-themed moments, the promotions offered a charming glimpse into the love story awaiting viewers.",
          "image": "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%280%29.webp",
          "imageAlt": "Fulfill: Official Worship & Promotion — April 2026",
          "detail": {
            "eyebrow": "21 APRIL 2026",
            "title": "Fulfill: Official Worship & Promotion",
            "narrative": "Oom and Bam brought the world of Fulfill closer to fans through Channel 3’s promotional content, introducing the newlywed journey of Ai-Oon and Pafun. From their marriage certificate reveal to playful wedding-themed moments, the promotions offered a charming glimpse into the love story awaiting viewers.",
            "sources": [
              {
                "label": "Manager Online",
                "href": "https://mgronline.com/drama/detail/9690000037492"
              },
              {
                "label": "OomBam content listing",
                "href": "https://www.namu.moe/w/%EC%9B%80%EB%B1%80"
              }
            ],
            "creditText": "Photo: @oombam_ch3",
            "creditHref": "https://www.instagram.com/oombam_ch3/",
            "creditLinks": [
              {
                "label": "@oombam_ch3",
                "href": "https://www.instagram.com/oombam_ch3/"
              }
            ],
            "galleries": {
              "pair": [
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%280%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%281%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%282%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%283%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%284%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%285%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%286%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%287%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%288%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%289%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2810%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2811%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2812%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2813%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2814%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2815%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2816%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2817%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2818%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2819%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2820%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2821%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2822%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2823%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2824%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2825%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2826%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2827%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2828%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2829%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2830%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2831%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2832%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2833%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2834%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2835%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2836%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2837%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2838%29.webp",
                "assets/images/2026/April/WorshipPromo/OB%20Worship%20Promo%20%2839%29.webp"
              ]
            }
          }
        },
        {
          "date": "24 Apr",
          "title": "Fulfill: First Premiere & Press Tour",
          "summary": "A milestone for OomBam as Fulfill รักเติมเต็ม made its highly anticipated debut. At the First Premiere with OomBam, fans gathered at Major Cineplex Ratchayothin to celebrate the beginning of Ai-Oon and Pafun’s story. From special performances and playful activities to heartfelt fan surprises, the evening marked a memorable new chapter for Oom, Bam, and the Blossoms.",
          "image": "assets/images/2026/April/PremierPressTour/OB_Premier%20Press%20Tour%20%280%29.webp",
          "imageAlt": "Fulfill: First Premiere & Press Tour — April 2026",
          "detail": {
            "eyebrow": "24 APRIL 2026",
            "title": "Fulfill: First Premiere & Press Tour",
            "narrative": "A milestone for OomBam as Fulfill รักเติมเต็ม made its highly anticipated debut. At the First Premiere with OomBam, fans gathered at Major Cineplex Ratchayothin to celebrate the beginning of Ai-Oon and Pafun’s story. From special performances and playful activities to heartfelt fan surprises, the evening marked a memorable new chapter for Oom, Bam, and the Blossoms.",
            "sources": [
              {
                "label": "TrueID premiere recap",
                "href": "https://entertainment.trueid.net/detail/94Dj8dzwnyPO"
              },
              {
                "label": "Official event listing",
                "href": "https://www.thaiticketmajor.com/performance/fulfill-first-premiere-with-oombam.html"
              }
            ],
            "creditText": "Photo: @oombam_ch3",
            "creditHref": "https://www.instagram.com/oombam_ch3/",
            "creditLinks": [
              {
                "label": "@oombam_ch3",
                "href": "https://www.instagram.com/oombam_ch3/"
              }
            ],
            "galleries": {
              "pair": [
                "assets/images/2026/April/PremierPressTour/OB_Premier%20Press%20Tour%20%280%29.webp",
                "assets/images/2026/April/PremierPressTour/OB_Premier%20Press%20Tour%20%281%29.webp",
                "assets/images/2026/April/PremierPressTour/OB_Premier%20Press%20Tour%20%282%29.webp",
                "assets/images/2026/April/PremierPressTour/OB_Premier%20Press%20Tour%20%283%29.webp",
                "assets/images/2026/April/PremierPressTour/OB_Premier%20Press%20Tour%20%284%29.webp",
                "assets/images/2026/April/PremierPressTour/OB_Premier%20Press%20Tour%20%285%29.webp",
                "assets/images/2026/April/PremierPressTour/OB_Premier%20Press%20Tour%20%286%29.webp",
                "assets/images/2026/April/PremierPressTour/OB_Premier%20Press%20Tour%20%287%29.webp",
                "assets/images/2026/April/PremierPressTour/OB_Premier%20Press%20Tour%20%288%29.webp",
                "assets/images/2026/April/PremierPressTour/OB_Premier%20Press%20Tour%20%289%29.webp",
                "assets/images/2026/April/PremierPressTour/OB_Premier%20Press%20Tour%20%2810%29.webp",
                "assets/images/2026/April/PremierPressTour/OB_Premier%20Press%20Tour%20%2811%29.webp",
                "assets/images/2026/April/PremierPressTour/OB_Premier%20Press%20Tour%20%2812%29.webp",
                "assets/images/2026/April/PremierPressTour/OB_Premier%20Press%20Tour%20%2813%29.webp",
                "assets/images/2026/April/PremierPressTour/OB_Premier%20Press%20Tour%20%2814%29.webp"
              ]
            }
          }
        },
        {
          "date": "26 Apr",
          "title": "Fulfill: Episode 1 Highlights & Reactions",
          "summary": "Following the premiere of Fulfill, Oom and Bam continued sharing the excitement surrounding the series’ opening episode. Through interviews, reactions, and behind-the-scenes conversations, they revisited the beginning of Ai-Oon and Pafun’s married life, keeping the celebration alive as fans embraced their story.",
          "image": "assets/images/2026/April/EP1HighlightReaction/OB_EP1%20Highlights%20Reaction%20%281%29.webp",
          "imageAlt": "Fulfill: Episode 1 Highlights & Reactions — April 2026",
          "detail": {
            "eyebrow": "26 APRIL 2026",
            "title": "Fulfill: Episode 1 Highlights & Reactions",
            "narrative": "Following the premiere of Fulfill, Oom and Bam continued sharing the excitement surrounding the series’ opening episode. Through interviews, reactions, and behind-the-scenes conversations, they revisited the beginning of Ai-Oon and Pafun’s married life, keeping the celebration alive as fans embraced their story.",
            "sources": [
              {
                "label": "TrueID post-premiere coverage",
                "href": "https://entertainment.trueid.net/detail/94Dj8dzwnyPO"
              },
              {
                "label": "OomBam content listing",
                "href": "https://www.namu.moe/w/%EC%9B%80%EB%B1%80"
              }
            ],
            "creditText": "Photo: @oombam_ch3",
            "creditHref": "https://www.instagram.com/oombam_ch3/",
            "creditLinks": [
              {
                "label": "@oombam_ch3",
                "href": "https://www.instagram.com/oombam_ch3/"
              }
            ],
            "galleries": {
              "pair": [
                "assets/images/2026/April/EP1HighlightReaction/OB_EP1%20Highlights%20Reaction%20%281%29.webp",
                "assets/images/2026/April/EP1HighlightReaction/OB_EP1%20Highlights%20Reaction%20%282%29.webp",
                "assets/images/2026/April/EP1HighlightReaction/OB_EP1%20Highlights%20Reaction%20%283%29.webp",
                "assets/images/2026/April/EP1HighlightReaction/OB_EP1%20Highlights%20Reaction%20%284%29.webp",
                "assets/images/2026/April/EP1HighlightReaction/OB_EP1%20Highlights%20Reaction%20%285%29.webp",
                "assets/images/2026/April/EP1HighlightReaction/OB_EP1%20Highlights%20Reaction%20%286%29.webp",
                "assets/images/2026/April/EP1HighlightReaction/OB_EP1%20Highlights%20Reaction%20%287%29.webp",
                "assets/images/2026/April/EP1HighlightReaction/OB_EP1%20Highlights%20Reaction%20%288%29.webp",
                "assets/images/2026/April/EP1HighlightReaction/OB_EP1%20Highlights%20Reaction%20%289%29.webp"
              ]
            }
          }
        }
      ]
    }
  ];

  const monthMap = new Map(MOMENTS_MONTHS.map((month, index) => [month.key, { ...month, index }]));


  // FEAT-009 — Preserve the existing Moments rail; add accessible 5-second autoplay.
  const momentsRail = document.querySelector(".moments-magazine-strip");
  const momentsViewport = document.querySelector(".moments-carousel-viewport");
  const momentsShell = document.querySelector(".moments-carousel-shell");
  const momentsPrev = document.querySelector(".moments-carousel-nav--prev");
  const momentsNext = document.querySelector(".moments-carousel-nav--next");
  const momentsMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const momentsMobile = window.matchMedia("(max-width: 760px)");
  let momentsRailIndex = 0;
  let momentsPauseUntil = 0;
  let momentsHovered = false;
  let momentsTouching = false;
  let momentsTimer = null;
  let momentsScrollReset = null;
  const momentsCards = () => momentsRail ? [...momentsRail.children].filter(card => !card.hidden && card.getAttribute("aria-hidden") !== "true") : [];
  const momentsMaxIndex = () => Math.max(0, momentsCards().length - 5);
  const momentsManualPause = () => { momentsPauseUntil = Date.now() + 12000; };
  const updateMomentsRail = () => {
    if (!momentsRail) return;
    if (momentsMobile.matches) {
      momentsRailIndex = 0;
      momentsRail.classList.remove("is-shifted");
      momentsRail.style.removeProperty("--moments-rail-offset");
      if (momentsPrev) momentsPrev.disabled = true;
      if (momentsNext) momentsNext.disabled = true;
      return;
    }
    momentsRailIndex = Math.min(momentsRailIndex, momentsMaxIndex());
    momentsRail.classList.toggle("is-shifted", momentsRailIndex > 0);
    momentsRail.style.setProperty("--moments-rail-offset", String(momentsRailIndex));
    if (momentsPrev) momentsPrev.disabled = momentsRailIndex === 0;
    if (momentsNext) momentsNext.disabled = momentsRailIndex === momentsMaxIndex();
  };
  const momentsAdvance = () => {
    if (!momentsRail || !momentsViewport) return;
    if (momentsMobile.matches) {
      const cards = momentsCards();
      if (cards.length < 2) return;
      const current = momentsViewport.scrollLeft;
      const nextCard = cards.find(card => card.offsetLeft - momentsRail.offsetLeft > current + 8);
      if (nextCard) {
        momentsViewport.scrollTo({ left: nextCard.offsetLeft - momentsRail.offsetLeft, behavior: "smooth" });
      } else {
        // Return smoothly to the beginning without changing any card or credit.
        momentsViewport.scrollTo({ left: 0, behavior: "smooth" });
      }
    } else {
      momentsRailIndex = momentsRailIndex >= momentsMaxIndex() ? 0 : momentsRailIndex + 1;
      updateMomentsRail();
    }
  };
  momentsPrev?.addEventListener("click", () => { momentsManualPause(); momentsRailIndex = Math.max(0, momentsRailIndex - 1); updateMomentsRail(); });
  momentsNext?.addEventListener("click", () => { momentsManualPause(); momentsRailIndex = Math.min(momentsMaxIndex(), momentsRailIndex + 1); updateMomentsRail(); });
  momentsShell?.addEventListener("mouseenter", () => { momentsHovered = true; });
  momentsShell?.addEventListener("mouseleave", () => { momentsHovered = false; });
  momentsShell?.addEventListener("focusin", () => { momentsHovered = true; });
  momentsShell?.addEventListener("focusout", event => { if (!momentsShell.contains(event.relatedTarget)) momentsHovered = false; });
  momentsViewport?.addEventListener("touchstart", () => { momentsTouching = true; momentsManualPause(); }, { passive: true });
  momentsViewport?.addEventListener("touchend", () => { momentsTouching = false; momentsManualPause(); }, { passive: true });
  momentsViewport?.addEventListener("touchcancel", () => { momentsTouching = false; momentsManualPause(); }, { passive: true });
  momentsViewport?.addEventListener("pointerdown", momentsManualPause, { passive: true });
  momentsViewport?.addEventListener("wheel", momentsManualPause, { passive: true });
  momentsViewport?.addEventListener("keydown", momentsManualPause);
  window.addEventListener("resize", updateMomentsRail, { passive: true });
  updateMomentsRail();
  if (momentsRail && momentsViewport) {
    momentsTimer = window.setInterval(() => {
      if (document.hidden || momentsMotion.matches || momentsHovered || momentsTouching ||
          Date.now() < momentsPauseUntil || document.body.classList.contains("moments-open")) return;
      momentsAdvance();
    }, 5000);
  }

  const modal = document.getElementById("momentsModal");
  const modalEyebrow = document.getElementById("momentsModalEyebrow");
  const modalTitle = document.getElementById("momentsModalTitle");
  const modalIntro = document.getElementById("momentsModalIntro");
  const modalImage = document.getElementById("momentsModalImage");
  const modalCredit = document.getElementById("momentsModalCredit");
  const monthPhotoCredit = document.getElementById("momentsMonthPhotoCredit");
  const modalNote = document.getElementById("momentsModalNote");
  const modalEvents = document.getElementById("momentsModalEvents");
  const eventBackButton = document.getElementById("momentsEventBack");
  const eventGallery = document.getElementById("momentsEventGallery");
  const galleryPrevButton = document.getElementById("momentsGalleryPrev");
  const galleryNextButton = document.getElementById("momentsGalleryNext");
  const galleryCounter = document.getElementById("momentsGalleryCounter");
  const galleryCredit = document.getElementById("momentsGalleryCredit");
  const galleryMeta = document.getElementById("momentsGalleryMeta");
  const storyArchive = document.getElementById("momentsStoryArchive");
  const eventsHeading = document.querySelector(".moments-modal__events-heading");
  const modalFooter = document.querySelector(".moments-modal__footer--editorial");
  const openers = [...document.querySelectorAll("[data-moment-open]")];
  const closers = [...document.querySelectorAll("[data-moments-close]")];
  const prevButton = document.querySelector("[data-moments-prev]");
  const nextButton = document.querySelector("[data-moments-next]");

  if (!modal || !openers.length) return;

  let activeMonthKey = MOMENTS_MONTHS[0].key;
  let lastFocusedEl = null;
  let lockedScrollY = 0;
  let scrollLocked = false;

  const lockScroll = () => {
    if (scrollLocked) return;
    lockedScrollY = window.scrollY || window.pageYOffset || 0;
    body.style.position = "fixed";
    body.style.top = `-${lockedScrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";
    body.classList.add("moments-open");
    scrollLocked = true;
  };

  const unlockScroll = () => {
    if (!scrollLocked) return;
    body.style.position = "";
    body.style.top = "";
    body.style.left = "";
    body.style.right = "";
    body.style.width = "";
    body.style.overflow = "";
    body.classList.remove("moments-open");
    scrollLocked = false;
    window.scrollTo(0, lockedScrollY);
  };

  const buildCreditNode = (month) => {
    // Keep attribution attached to the month hero image, not in the copy panel.
    if (modalCredit) {
      modalCredit.replaceChildren();
      modalCredit.hidden = true;
    }
    if (!monthPhotoCredit) return;
    monthPhotoCredit.textContent = month.creditText || "Photo: @dewy_photo";
    if (month.creditHref) {
      monthPhotoCredit.href = month.creditHref;
      monthPhotoCredit.removeAttribute("aria-disabled");
    } else {
      monthPhotoCredit.href = "#";
      monthPhotoCredit.setAttribute("aria-disabled", "true");
    }
    monthPhotoCredit.hidden = false;
  };

  const setNarrativeContent = (container, content, parts = null) => {
    if (!container) return;
    container.replaceChildren();

    if (Array.isArray(parts) && parts.length) {
      parts.forEach((text) => {
        const paragraph = document.createElement("p");
        paragraph.textContent = text;
        container.append(paragraph);
      });
      return;
    }

    container.textContent = content || "";
  };

  const buildEvents = (month) => {
    if (!modalEvents) return;
    modalEvents.replaceChildren();
    month.events.forEach((event) => {
      const item = document.createElement(event.detail ? "button" : "div");
      item.className = `moments-modal__moment-link moments-timeline-row${event.detail ? " is-clickable" : " is-static"}`;
      if (event.detail) {
        item.type = "button";
        item.setAttribute("aria-label", `Open ${event.title} photo story`);
        item.addEventListener("click", () => renderEventDetail(month, event));
      }
      const date = document.createElement("span");
      date.className = "moments-timeline-date";
      if (event.date) {
        const match = event.date.match(/^(\d{1,2}(?:[–-]\d{1,2})?)\s+([A-Za-z]{3})$/);
        if (match) {
          const day = document.createElement("strong");
          day.textContent = match[1].padStart(2, "0");
          const mon = document.createElement("small");
          mon.textContent = match[2].toUpperCase();
          date.append(day, mon);
        } else {
          date.textContent = event.date;
        }
      } else {
        date.textContent = "✦";
        date.classList.add("is-undated");
      }
      const copy = document.createElement("span");
      copy.className = "moments-timeline-copy";
      const title = document.createElement("span");
      title.className = "moments-timeline-title";
      title.textContent = event.title;
      copy.append(title);
      item.append(date, copy);
      modalEvents.append(item);
    });
  };

  let activeGalleryPhotos = [];
  let activeGalleryIndex = 0;
  let activeGalleryEvent = null;

  const getEventGalleryPhotos = (event) => {
    const galleries = event.detail?.galleries || {};
    return ["pair", "oom", "bam"].flatMap((key) => galleries[key] || []);
  };

  const renderGalleryPhoto = (index) => {
    if (!activeGalleryPhotos.length || !activeGalleryEvent || !modalImage) return;
    activeGalleryIndex = (index + activeGalleryPhotos.length) % activeGalleryPhotos.length;
    const src = activeGalleryPhotos[activeGalleryIndex];
    modalImage.src = src;
    modalImage.alt = `${activeGalleryEvent.title} — photo ${activeGalleryIndex + 1} of ${activeGalleryPhotos.length}`;
    modalImage.style.objectPosition = "center center";
    const galleryStage = modalImage.closest(".moments-modal__gallery-stage");
    if (galleryStage) galleryStage.style.setProperty("--moments-gallery-bg", `url("${src.replace(/"/g, "\\\"")}")`);
    if (galleryCounter) {
      const current = activeGalleryIndex + 1;
      const total = activeGalleryPhotos.length;
      galleryCounter.textContent = `${current} of ${total}`;
    }
    if (galleryCredit) {
      galleryCredit.replaceChildren();
      const creditSource = activeGalleryEvent.detail || activeGalleryEvent;
      const links = creditSource.creditLinks || [];
      const prefix = document.createElement("span");
      prefix.textContent = links.length ? (links.length > 1 ? "Photos · " : "Photo · ") : "";
      galleryCredit.append(prefix);

      if (links.length) {
        links.forEach((item, linkIndex) => {
          if (linkIndex) galleryCredit.append(document.createTextNode(" · "));
          const link = document.createElement("a");
          link.href = item.href;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = `${item.label} ↗`;
          galleryCredit.append(link);
        });
        if (creditSource.creditSuffix) {
          galleryCredit.append(document.createTextNode(creditSource.creditSuffix));
        }
      } else {
        const link = document.createElement("a");
        link.href = creditSource.creditHref || "#";
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = `${(creditSource.creditText || "Photo: @dewy_photo").replace(/^Photos?:\s*/, "")} ↗`;
        galleryCredit.append(link);
      }
    }
  };

  const renderEventDetail = (month, event) => {
    if (!event.detail) return;
    const panel = modal.querySelector(".moments-modal__panel");
    panel?.classList.add("is-event-detail");

    if (modalEyebrow) modalEyebrow.textContent = "";
    if (modalTitle) {
      const detailTitle = event.detail.title || event.title;
      modalTitle.textContent = detailTitle;
    }
    setNarrativeContent(
      modalIntro,
      event.detail.narrative || event.summary,
      event.detail.narrativeParts
    );
    // Optional editorial source links for event details; existing galleries unchanged.
    if (modalIntro && Array.isArray(event.detail.sources) && event.detail.sources.length) {
      const references = document.createElement("p");
      references.append(document.createTextNode("Sources: "));
      event.detail.sources.forEach((source, index) => {
        if (index) references.append(document.createTextNode(" · "));
        const link = document.createElement("a");
        link.href = source.href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = source.label + " ↗";
        references.append(link);
      });
      modalIntro.append(references);
    }
    if (modalNote) modalNote.textContent = "";

    if (modalCredit) {
      modalCredit.replaceChildren();
      modalCredit.hidden = true;
    }
    if (monthPhotoCredit) monthPhotoCredit.hidden = true;

    // Burberry uses attributed external Story links, never an empty image gallery.
    const storyMode = Array.isArray(event.detail.stories) && event.detail.stories.length > 0;
    if (storyArchive) {
      storyArchive.replaceChildren();
      storyArchive.hidden = !storyMode;
      if (storyMode) {
        const heading = document.createElement("div");
        heading.className = "moments-story-archive__heading";
        heading.innerHTML = "<span>15 OCT · BURBERRY WINTER 2026</span><h3>Through Their Stories</h3><p>Moments shared through Instagram Stories and archived by OomBam Society Philippines.</p>";
        const carousel = document.createElement("div");
        carousel.className = "moments-story-carousel";
        const viewport = document.createElement("div");
        viewport.className = "moments-story-carousel__viewport";
        const controls = document.createElement("div");
        controls.className = "moments-story-carousel__controls";
        const previous = document.createElement("button");
        previous.type = "button";
        previous.className = "moments-story-carousel__nav";
        previous.textContent = "‹";
        previous.setAttribute("aria-label", "Previous Burberry story");
        const count = document.createElement("span");
        count.className = "moments-story-carousel__count";
        const next = document.createElement("button");
        next.type = "button";
        next.className = "moments-story-carousel__nav";
        next.textContent = "›";
        next.setAttribute("aria-label", "Next Burberry story");
        controls.append(previous, count, next);
        carousel.append(viewport, controls);
        let storyIndex = 0;
        let embedVersion = 0;
        const renderStory = () => {
          const currentVersion = ++embedVersion;
          const story = event.detail.stories[storyIndex];
          viewport.replaceChildren();
          count.textContent = `${String(storyIndex + 1).padStart(2, "0")} / ${String(event.detail.stories.length).padStart(2, "0")}`;
          const label = document.createElement("p");
          label.className = "moments-story-carousel__label";
          label.textContent = `STORY ${String(storyIndex + 1).padStart(2, "0")} · ${story.label}`;
          const embed = document.createElement("div");
          embed.className = "moments-story-carousel__embed";
          const hint = document.createElement("p");
          hint.className = "moments-story-carousel__hint";
          hint.textContent = "Video preview may require X access. Open the original post if the player does not load.";
          const links = document.createElement("div");
          links.className = "moments-story-carousel__links";
          const source = document.createElement("a");
          source.href = story.sourceHref;
          source.target = "_blank";
          source.rel = "noopener noreferrer";
          source.textContent = `Original IG: ${story.source} ↗`;
          const post = document.createElement("a");
          post.href = story.url;
          post.target = "_blank";
          post.rel = "noopener noreferrer";
          post.textContent = "View video on X ↗";
          links.append(source, post);
          // Independent, accessible fallback that remains clickable when X blocks embeds.
          const fallback = document.createElement("a");
          fallback.className = "moments-story-carousel__fallback";
          fallback.href = story.url;
          fallback.target = "_blank";
          fallback.rel = "noopener noreferrer";
          fallback.textContent = "Watch original video on X ↗";
          viewport.append(label, embed, hint, links, fallback);
          const postId = story.url.match(/status\/(\d+)/)?.[1];
          if (!postId) return;
          const mount = () => {
            if (currentVersion !== embedVersion || !embed.isConnected || !window.twttr?.widgets?.createTweet) return;
            window.twttr.widgets.createTweet(postId, embed, { conversation: "none", cards: "visible", align: "center", dnt: true })
              .then((element) => { if (!element && currentVersion === embedVersion) hint.textContent = "X preview unavailable. Use View video on X."; })
              .catch(() => { if (currentVersion === embedVersion) hint.textContent = "X preview unavailable. Use View video on X."; });
          };
          if (window.twttr?.widgets?.createTweet) mount();
          else {
            if (!document.querySelector('script[data-oombam-x-widget]')) {
              const script = document.createElement("script");
              script.src = "https://platform.twitter.com/widgets.js";
              script.async = true;
              script.dataset.oombamXWidget = "";
              script.onload = mount;
              script.onerror = () => { hint.textContent = "X preview unavailable. Use View video on X."; };
              document.head.append(script);
            } else {
              const awaitWidget = () => {
                if (currentVersion !== embedVersion) return;
                if (window.twttr?.widgets?.createTweet) mount();
                else hint.textContent = "If the X player is unavailable, use View video on X.";
              };
              document.querySelector('script[data-oombam-x-widget]')?.addEventListener("load", awaitWidget, { once: true });
            }
          }
        };
        previous.addEventListener("click", () => { storyIndex = (storyIndex - 1 + event.detail.stories.length) % event.detail.stories.length; renderStory(); });
        next.addEventListener("click", () => { storyIndex = (storyIndex + 1) % event.detail.stories.length; renderStory(); });
        renderStory();
        const credit = document.createElement("p");
        credit.className = "moments-story-archive__credit";
        const archiveLink = document.createElement("a");
        archiveLink.href = "https://x.com/OomBamSocietyPH";
        archiveLink.target = "_blank";
        archiveLink.rel = "noopener noreferrer";
        archiveLink.textContent = "@OomBamSocietyPH ↗";
        credit.append("Shared on X by ", archiveLink, " · Original IG Stories credited individually above.");
        storyArchive.append(heading, carousel, credit);
      }
    }
    if (modalImage) modalImage.hidden = storyMode;
    const galleryStage = modalImage?.closest(".moments-modal__gallery-stage");
    if (galleryStage) galleryStage.classList.toggle("has-story-archive", storyMode);
    activeGalleryEvent = event;
    activeGalleryPhotos = getEventGalleryPhotos(event);
    const preferred = event.image;
    activeGalleryIndex = Math.max(0, activeGalleryPhotos.indexOf(preferred));
    if (!activeGalleryPhotos.length && preferred) activeGalleryPhotos = [preferred];
    if (!storyMode) renderGalleryPhoto(activeGalleryIndex);

    if (eventBackButton) {
      eventBackButton.hidden = false;
      eventBackButton.textContent = `← Back to ${month.eyebrow.split(" ")[0]}`;
      eventBackButton.onclick = () => renderMonth(month.key);
    }
    if (eventGallery) eventGallery.hidden = storyMode || activeGalleryPhotos.length < 2;
    if (galleryMeta) galleryMeta.hidden = storyMode || !activeGalleryPhotos.length;
    if (eventsHeading) eventsHeading.hidden = true;
    if (modalEvents) modalEvents.hidden = true;
    if (modalFooter) modalFooter.hidden = true;


    const copyPanel = modal.querySelector(".moments-modal__masthead-copy");
    if (copyPanel) copyPanel.scrollTop = 0;
    if (panel) panel.scrollTo({ top: 0, behavior: "auto" });
  };

  // Stable gallery controls: bind once instead of rebinding on each event render.
  galleryPrevButton?.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (activeGalleryPhotos.length) renderGalleryPhoto(activeGalleryIndex - 1);
  });

  galleryNextButton?.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (activeGalleryPhotos.length) renderGalleryPhoto(activeGalleryIndex + 1);
  });

  // Gallery swipe support — bind to the actual photo frame, not the outer canvas.
  // Pointer Events cover modern touch devices; touchstart/touchend is retained as
  // an iOS/iPadOS fallback. Vertical page scrolling remains available.
  const gallerySwipeSurface = document.getElementById("momentsGalleryPhotoFrame");
  let galleryPointerStartX = null;
  let galleryPointerStartY = null;
  let galleryTouchStartX = null;
  let galleryTouchStartY = null;

  const advanceFromSwipe = (dx, dy) => {
    if (!activeGalleryPhotos.length) return;
    if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy) * 1.15) return;
    renderGalleryPhoto(dx < 0 ? activeGalleryIndex + 1 : activeGalleryIndex - 1);
  };

  if (gallerySwipeSurface) {
    gallerySwipeSurface.style.touchAction = "pan-y";

    gallerySwipeSurface.addEventListener("pointerdown", (event) => {
      if (event.target.closest("a")) return;
      if (!activeGalleryPhotos.length || event.pointerType === "mouse") return;
      galleryPointerStartX = event.clientX;
      galleryPointerStartY = event.clientY;
    });

    gallerySwipeSurface.addEventListener("pointerup", (event) => {
      if (event.target.closest("a")) { galleryPointerStartX = null; galleryPointerStartY = null; return; }
      if (galleryPointerStartX == null || galleryPointerStartY == null) return;
      const dx = event.clientX - galleryPointerStartX;
      const dy = event.clientY - galleryPointerStartY;
      galleryPointerStartX = null;
      galleryPointerStartY = null;
      advanceFromSwipe(dx, dy);
    });

    gallerySwipeSurface.addEventListener("pointercancel", () => {
      galleryPointerStartX = null;
      galleryPointerStartY = null;
    });

    gallerySwipeSurface.addEventListener("touchstart", (event) => {
      if (event.target.closest("a")) return;
      if (!activeGalleryPhotos.length || event.touches.length !== 1) return;
      galleryTouchStartX = event.touches[0].clientX;
      galleryTouchStartY = event.touches[0].clientY;
    }, { passive: true });

    gallerySwipeSurface.addEventListener("touchend", (event) => {
      if (event.target.closest("a")) { galleryTouchStartX = null; galleryTouchStartY = null; return; }
      if (galleryTouchStartX == null || galleryTouchStartY == null || !event.changedTouches.length) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - galleryTouchStartX;
      const dy = touch.clientY - galleryTouchStartY;
      galleryTouchStartX = null;
      galleryTouchStartY = null;
      advanceFromSwipe(dx, dy);
    }, { passive: true });
  }


  // v20.11.4 — Keep social credit links independent from gallery swipe/click handling.
  galleryCredit?.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link) return;
    event.stopPropagation();
  });

  const updateNavButtons = (month) => {
    if (!prevButton || !nextButton) return;
    const prevMonth = MOMENTS_MONTHS[month.index - 1];
    const nextMonth = MOMENTS_MONTHS[month.index + 1];

    prevButton.disabled = !prevMonth;
    nextButton.disabled = !nextMonth;
    prevButton.dataset.targetMonth = prevMonth?.key || "";
    nextButton.dataset.targetMonth = nextMonth?.key || "";
    prevButton.textContent = prevMonth ? `← ${prevMonth.eyebrow}` : "← Previous Month";
    nextButton.textContent = nextMonth ? `${nextMonth.eyebrow} →` : "Next Month →";
  };

  const renderMonth = (monthKey) => {
    const month = monthMap.get(monthKey) || MOMENTS_MONTHS[0];
    activeMonthKey = month.key;

    // Scope October heading adjustments to its month overview only.
    modal.querySelector(".moments-modal__panel")?.classList.toggle("is-october-month", month.key === "october");
    modal.querySelector(".moments-modal__panel")?.classList.remove("is-event-detail");
    activeGalleryPhotos = [];
    activeGalleryIndex = 0;
    activeGalleryEvent = null;
    if (storyArchive) { storyArchive.hidden = true; storyArchive.replaceChildren(); }
    if (modalImage) modalImage.hidden = false;
    modalImage?.closest(".moments-modal__gallery-stage")?.classList.remove("has-story-archive");
    if (eventBackButton) eventBackButton.hidden = true;
    if (eventGallery) eventGallery.hidden = true;
    if (galleryMeta) galleryMeta.hidden = true;
    if (eventsHeading) eventsHeading.hidden = false;
    if (modalEvents) modalEvents.hidden = false;
    if (modalFooter) modalFooter.hidden = false;

    if (modalEyebrow) modalEyebrow.textContent = month.eyebrow.replace(" ", " · ");
    if (modalTitle) modalTitle.textContent = month.title;
    setNarrativeContent(modalIntro, month.intro);
    if (modalImage) {
      modalImage.src = month.image;
      modalImage.alt = month.alt;
      modalImage.style.objectPosition = "center center";
      const galleryStage = modalImage.closest(".moments-modal__gallery-stage");
      if (galleryStage) galleryStage.style.setProperty("--moments-gallery-bg", `url("${month.image}")`);
    }
    if (modalNote) modalNote.textContent = "";
    if (modalCredit) {
      modalCredit.hidden = false;
      buildCreditNode(month);
    }
    buildEvents(month);
    updateNavButtons(month);
  };

  const openModal = (monthKey) => {
    lastFocusedEl = document.activeElement;
    renderMonth(monthKey);
    lockScroll();
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => modal.querySelector(".moments-modal__close")?.focus({ preventScroll: true }));
  };

  const closeModal = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    unlockScroll();
    lastFocusedEl?.focus?.({ preventScroll: true });
  };

  openers.forEach((opener) => {
    opener.addEventListener("click", () => {
      const key = opener.getAttribute("data-moment-open") || MOMENTS_MONTHS[0].key;
      openModal(key);
    });
  });

  closers.forEach((closer) => closer.addEventListener("click", closeModal));

  prevButton?.addEventListener("click", () => {
    const key = prevButton.dataset.targetMonth;
    if (key) renderMonth(key);
  });

  nextButton?.addEventListener("click", () => {
    const key = nextButton.dataset.targetMonth;
    if (key) renderMonth(key);
  });

  document.addEventListener("keydown", (event) => {
    if (!modal.classList.contains("is-open")) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeModal();
      return;
    }
    const isEventDetail = modal.querySelector(".moments-modal__panel")?.classList.contains("is-event-detail");
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (isEventDetail && activeGalleryPhotos.length) renderGalleryPhoto(activeGalleryIndex - 1);
      else if (prevButton?.dataset.targetMonth) renderMonth(prevButton.dataset.targetMonth);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      if (isEventDetail && activeGalleryPhotos.length) renderGalleryPhoto(activeGalleryIndex + 1);
      else if (nextButton?.dataset.targetMonth) renderMonth(nextButton.dataset.targetMonth);
    }
  });
})();

/* =========================================================
   HOMEPAGE 15.20 — OUR STORY MODAL (isolated add-on)
   Base retained from Moments v15.19
========================================================= */
(() => {
const storyModal=document.getElementById("storyModal"),storyReader=document.getElementById("storyModalReader");
  const storyOpeners=[...document.querySelectorAll("[data-story-open]")],storyClosers=[...document.querySelectorAll("[data-story-close]")],storyChapterButtons=[...document.querySelectorAll("[data-story-chapter]")],storySections=[...document.querySelectorAll("[data-story-section]")];
  let storyLastFocus=null,storyScrollY=0;
  function setActiveStoryChapter(id){storyChapterButtons.forEach(b=>{const a=b.dataset.storyChapter===id;b.classList.toggle("is-active",a);if(b.closest(".story-modal__nav"))b.setAttribute("aria-current",a?"true":"false")})}
  function goToStoryChapter(id){const c=document.getElementById(id);if(!c||!storyReader)return;setActiveStoryChapter(id);storyReader.scrollTo({top:c.offsetTop-18,behavior:"smooth"})}
  function openStoryModal(){if(!storyModal)return;storyLastFocus=document.activeElement;storyScrollY=window.scrollY||0;storyModal.classList.add("is-open");storyModal.setAttribute("aria-hidden","false");document.body.classList.add("story-modal-open");if(storyReader)storyReader.scrollTop=0;setActiveStoryChapter("storyChapter01");requestAnimationFrame(()=>(window.matchMedia("(min-width: 901px), (min-width: 700px) and (max-width: 900px) and (orientation: portrait)").matches ? storyModal.querySelector(".osd-close") : storyModal.querySelector(".story-modal__close"))?.focus({preventScroll:true}))}
  function closeStoryModal(){if(!storyModal)return;storyModal.classList.remove("is-open");storyModal.setAttribute("aria-hidden","true");document.body.classList.remove("story-modal-open");window.scrollTo(0,storyScrollY);storyLastFocus?.focus?.({preventScroll:true})}
  storyOpeners.forEach(b=>b.addEventListener("click",openStoryModal));storyClosers.forEach(b=>b.addEventListener("click",closeStoryModal));storyChapterButtons.forEach(b=>b.addEventListener("click",()=>goToStoryChapter(b.dataset.storyChapter)));
  if(storyReader&&storySections.length)storyReader.addEventListener("scroll",()=>{const top=storyReader.getBoundingClientRect().top;let active=storySections[0].id;storySections.forEach(s=>{if(s.getBoundingClientRect().top-top<=120)active=s.id});setActiveStoryChapter(active)},{passive:true});
  document.addEventListener("keydown",e=>{if(!storyModal?.classList.contains("is-open"))return;if(e.key==="Escape"){e.preventDefault();closeStoryModal();return}if(e.key!=="Tab")return;const f=[...storyModal.querySelectorAll('button:not([disabled]),a[href],summary,[tabindex]:not([tabindex="-1"])')].filter(x=>!x.hidden&&x.offsetParent!==null);if(!f.length)return;const first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}});
})();


/* 15.24: classify Our Story chapter media by its natural aspect ratio. */
(function () {
  function classifyStoryMedia(img) {
    if (!img || !img.closest) return;
    var figure = img.closest('.story-chapter__media');
    if (!figure || !img.naturalWidth || !img.naturalHeight) return;
    figure.classList.remove('is-portrait', 'is-landscape', 'is-square');
    var ratio = img.naturalWidth / img.naturalHeight;
    figure.classList.add(ratio < 0.88 ? 'is-portrait' : ratio > 1.12 ? 'is-landscape' : 'is-square');
  }

  document.querySelectorAll('.story-chapter__media img').forEach(function (img) {
    if (img.complete) classifyStoryMedia(img);
    img.addEventListener('load', function () { classifyStoryMedia(img); }, { once: true });
  });
})();


/* =========================================================
   HOMEPAGE 15.25 — OUR STORY CHAPTER VIEW CONTROLLER
   One active chapter at a time + nav centering
========================================================= */
(function () {
  const storyModal = document.getElementById('storyModal');
  if (!storyModal) return;

  const navItems = Array.from(storyModal.querySelectorAll('.story-modal__nav-item'));
  const chapters = Array.from(storyModal.querySelectorAll('.story-chapter'));
  const reader = storyModal.querySelector('.story-modal__reader');
  const nav = storyModal.querySelector('.story-modal__nav');

  if (!navItems.length || !chapters.length) return;

  function chapterIndexFromButton(button, fallbackIndex) {
    const target = button.getAttribute('data-story-chapter');
    if (target) {
      const found = chapters.findIndex((chapter) =>
        chapter.id === target || chapter.getAttribute('data-story-chapter') === target
      );
      if (found >= 0) return found;
    }
    return fallbackIndex;
  }

  function activateStoryChapter(index, opts = {}) {
    if (index < 0 || index >= chapters.length) return;

    chapters.forEach((chapter, i) => {
      const active = i === index;
      chapter.classList.toggle('is-active', active);
      chapter.hidden = !active;
      chapter.setAttribute('aria-hidden', active ? 'false' : 'true');
    });

    navItems.forEach((button, i) => {
      const active = chapterIndexFromButton(button, i) === index;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-current', active ? 'step' : 'false');
    });

    const activeButton = navItems.find((button, i) => chapterIndexFromButton(button, i) === index);
    if (activeButton && opts.centerNav !== false) {
      activeButton.scrollIntoView({
        behavior: opts.instant ? 'auto' : 'smooth',
        inline: 'center',
        block: 'nearest'
      });
    }

    if (reader && opts.resetScroll !== false) {
      reader.scrollTo({ top: 0, behavior: opts.instant ? 'auto' : 'smooth' });
    }
  }

  navItems.forEach((button, i) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      activateStoryChapter(chapterIndexFromButton(button, i), {
        resetScroll: true,
        centerNav: true
      });
    });
  });

  storyModal.querySelectorAll('[data-story-next], .story-chapter-next').forEach((control) => {
    control.addEventListener('click', (event) => {
      const activeIndex = chapters.findIndex((chapter) => !chapter.hidden);
      if (activeIndex < 0) return;
      event.preventDefault();
      activateStoryChapter(Math.min(activeIndex + 1, chapters.length - 1), {
        resetScroll: true,
        centerNav: true
      });
    });
  });

  storyModal.querySelectorAll('[data-story-prev], .story-chapter-prev').forEach((control) => {
    control.addEventListener('click', (event) => {
      const activeIndex = chapters.findIndex((chapter) => !chapter.hidden);
      if (activeIndex < 0) return;
      event.preventDefault();
      activateStoryChapter(Math.max(activeIndex - 1, 0), {
        resetScroll: true,
        centerNav: true
      });
    });
  });

  const initialIndex = Math.max(
    0,
    chapters.findIndex((chapter) => chapter.classList.contains('is-active') || !chapter.hidden)
  );
  activateStoryChapter(initialIndex, { instant: true, resetScroll: false, centerNav: false });

  // expose for existing modal-open logic if needed
  window.activateOomBamStoryChapter = activateStoryChapter;
})();


/* =========================================================
   HOMEPAGE 15.26 — STORY ACTION CONTROLS
========================================================= */
(function () {
  const modal = document.getElementById('storyModal');
  if (!modal) return;
  modal.querySelectorAll('.story-chapter-prev, .story-chapter-next').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      const id = button.getAttribute('data-story-chapter');
      const chapters = Array.from(modal.querySelectorAll('.story-chapter'));
      const index = chapters.findIndex((chapter) => chapter.id === id);
      if (index >= 0 && typeof window.activateOomBamStoryChapter === 'function') {
        window.activateOomBamStoryChapter(index, { resetScroll: true, centerNav: true });
      }
    });
  });
})();


/* =========================================================
   HOMEPAGE 15.31 — ISOLATED DESKTOP STORY CONTROLLER
========================================================= */
(function(){
  const modal=document.getElementById('storyModal');
  if(!modal)return;
  const panel=modal.querySelector('.osd-panel');
  if(!panel)return;
  const chapters=[...panel.querySelectorAll('.osd-chapter')];
  const buttons=[...panel.querySelectorAll('[data-osd-chapter]')];
  function show(id){
    chapters.forEach(ch=>{const on=ch.id===id;ch.hidden=!on;ch.classList.toggle('is-active',on)});
    panel.querySelectorAll('.osd-nav-item').forEach(b=>b.classList.toggle('is-active',b.dataset.osdChapter===id));
    panel.querySelectorAll('.osd-sources[open]').forEach(d=>d.removeAttribute('open'));
  }
  buttons.forEach(b=>b.addEventListener('click',e=>{e.preventDefault();show(b.dataset.osdChapter)}));
  document.querySelectorAll('[data-story-open]').forEach(b=>b.addEventListener('click',()=>{if(window.matchMedia('(min-width: 901px), (min-width: 700px) and (max-width: 900px) and (orientation: portrait)').matches)show('osdChapter01')}));
  show('osdChapter01');
})();

// =========================================================
// HOMEPAGE 15.44 — MEDIA DETAIL MODAL
// =========================================================
(() => {
  const modal = document.getElementById('mediaDetailModal');
  if (!modal) return;
  const DATA = {
    fulfill: { eyebrow:'Series', title:'Fulfill', image:'assets/images/OB_Media_Fulfill.jpeg?v=15.51', description:'Return to the story that started it all — from official episodes and behind-the-scenes material to special content and teasers from the Fulfill era.', credit:'Scan: emjoy · Blooming With You Photobook · @oombam_ch3', creditUrl:'https://www.instagram.com/oombam_ch3?utm_source=ig_web_button_share_sheet&stkn=ZDNlZDc0MzIxNw==', actions:[['Explore Fulfill','just-the-two-of-us.html'],['View original post','https://www.instagram.com/reel/DXTrNvUkfT_/']] },
    sakura: {
      eyebrow:'Special Collection',
      title:'When SAKURA Blooms',
      image:'assets/images/OB_Media_Sakura.jpeg?v=15.51',
      description:'A curated collection of the little scenes that made us pause, replay, and quietly go “oh.” Intimate clips from the Fulfill journey, gathered in the order they bloomed.',
      credit:'Scan: emjoy · Blooming With You Photobook · @oombam_ch3',
      creditUrl:'https://www.instagram.com/oombam_ch3?utm_source=ig_web_button_share_sheet&stkn=ZDNlZDc0MzIxNw==',
      actions:[],
      clips:[
        {videoId:'mFQnngiXaS0', caption:'One question, instant nostalgia. Their origin story gets a very soft replay.'},
        {videoId:'HgD8sHxSv0c', caption:'Episode one said “start gently” and apparently meant this gently.'},
        {videoId:'kxlfOFyq_JU', caption:'The relationship handbook: chase me when I say go away. Very efficient communication.'},
        {videoId:'5LWfwCdr188', caption:'A thank-you with suspiciously strong replay value.'},
        {videoId:'nthYOdQzlaY', caption:'Boundaries up, feelings louder. The tension is doing half the dialogue.'},
        {videoId:'k_cfZ42m-Hk', caption:'Tiny sentence, huge emotional damage—in the sweetest way.'},
        {videoId:'E2HkQ9VPsKc', caption:'Domestic softness unlocked. One birthday scene can feed a fandom for months.'},
        {videoId:'WiIJDRnHBfk', caption:'The story ended; the giggles absolutely did not. One last peek behind the curtain.'}
      ]
    },
    rabbit: { eyebrow:'Fan Perspective', title:'Rabbit Hole', image:'assets/images/RabbitHole.jpg', description:'A closer look through the eyes of fans: recurring details, parallels, gestures, interactions, and the little things that made Blossoms look twice.', credit:'Photo: @jzornphotoholic', creditUrl:'https://www.instagram.com/jzornphotoholic?utm_source=ig_web_button_share_sheet&igsi=ZDNlZDc0MzIxNw==', actions:[], note:'Rabbit Hole presents fan observations and interpretations as perspectives, not statements of fact about Oom or Bam.' },
    soundtrack: { eyebrow:'Soundtrack', title:'Soundtrack and Music Archive', image:'', videoId:'RHnPq3Z0A8c', playlistIds:'RHnPq3Z0A8c,CKclkO6HHrY,O4Aigpyt4Uc', description:'The official Fulfill soundtrack, performed by Oom Eisaya and Bam Saralee.', credit:'Official soundtrack · YouTube', actions:[['Oom Eisaya — Fulfill OST ↗','https://youtu.be/RHnPq3Z0A8c?si=doOy3CnVHBzP7ASw'],['Bam Saralee — Fulfill OST ↗','https://youtu.be/CKclkO6HHrY?si=vwnpGo217i5dTE7D'],['Bam Saralee — Music ↗','https://youtu.be/O4Aigpyt4Uc?si=_w3Y3V3ckyL2xthU']] }
  };
  const img=modal.querySelector('#mediaDetailImage'), eye=modal.querySelector('#mediaDetailEyebrow'), title=modal.querySelector('#mediaDetailTitle'), desc=modal.querySelector('#mediaDetailDescription'), actions=modal.querySelector('#mediaDetailActions'), credit=modal.querySelector('#mediaDetailCredit'), note=modal.querySelector('#mediaDetailNote'), collection=modal.querySelector('#mediaDetailCollection');
  const open=(key)=>{ const d=DATA[key]; if(!d)return; modal.dataset.mediaKey=key; const imageWrap=img.parentElement; imageWrap.querySelectorAll('.media-detail-modal__video').forEach(el=>el.remove()); img.hidden=false; img.src=d.image||''; img.alt=d.title||''; if(d.videoId){img.hidden=true;const frame=document.createElement('iframe');frame.className='media-detail-modal__video';frame.src=`https://www.youtube-nocookie.com/embed/${d.videoId}?rel=0&loop=1&playlist=${d.playlistIds||d.videoId}`;frame.title=`${d.title} — YouTube`;frame.loading='lazy';frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';frame.allowFullscreen=true;imageWrap.appendChild(frame)} eye.textContent=d.eyebrow; title.textContent=d.title; desc.textContent=d.description; actions.innerHTML=''; (d.actions||[]).forEach(([label,url])=>{const a=document.createElement('a');a.textContent=label;a.href=url;if(/^https?:/.test(url)){a.target='_blank';a.rel='noopener noreferrer'}actions.appendChild(a)}); credit.innerHTML=''; if(d.creditUrl){const a=document.createElement('a');a.href=d.creditUrl;a.target='_blank';a.rel='noopener noreferrer';a.textContent=d.credit+' ↗';credit.appendChild(a)}else credit.textContent=d.credit||''; if(d.note){note.textContent=d.note;note.hidden=false}else{note.textContent='';note.hidden=true} collection.innerHTML=''; if(Array.isArray(d.clips)&&d.clips.length){collection.hidden=false;d.clips.forEach((clip)=>{const card=document.createElement('article');card.className='sakura-clip-card';const player=document.createElement('div');player.className='sakura-clip-card__player';const frame=document.createElement('iframe');frame.src=`https://www.youtube-nocookie.com/embed/${clip.videoId}?rel=0`;frame.title='When SAKURA Blooms — Fulfill clip';frame.loading='lazy';frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';frame.allowFullscreen=true;const caption=document.createElement('p');caption.className='sakura-clip-card__caption';caption.textContent=clip.caption;player.appendChild(frame);card.appendChild(player);card.appendChild(caption);collection.appendChild(card)})}else{collection.hidden=true} modal.classList.add('is-open');modal.setAttribute('aria-hidden','false');document.body.classList.add('modal-open');modal.querySelector('.media-detail-modal__close')?.focus({preventScroll:true})};
  const close=()=>{modal.classList.remove('is-open');modal.setAttribute('aria-hidden','true');delete modal.dataset.mediaKey;modal.querySelectorAll('.media-detail-modal__video').forEach(el=>el.remove());collection.innerHTML='';collection.hidden=true;img.hidden=false;document.body.classList.remove('modal-open')};
  document.addEventListener('click',e=>{const trigger=e.target.closest('[data-media-detail-open]');if(trigger){e.preventDefault();open(trigger.dataset.mediaDetailOpen)}if(e.target.closest('[data-media-detail-close]'))close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.classList.contains('is-open'))close()});
})();

