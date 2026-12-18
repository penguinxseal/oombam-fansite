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

// Single source of truth for both desktop and mobile navigation.
(() => {
  const header = document.getElementById("siteHeader");
  const desktop = header?.querySelector("nav.ob-nav");
  const mobile = document.querySelector("#mobileMenu nav.ob-mobile-menu__panel");
  if (!desktop || !mobile) return; // Never create a header on headerless pages.
  const home = document.body.classList.contains("page-home");
  const menus = [
    { key: "welcome", label: "Welcome 🌸", href: "index.html#home" },
    { key: "story", label: "Our Story", href: "index.html#about" },
    { key: "oom", label: "Oom", href: "oom.html" },
    { key: "bam", label: "Bam", href: "bam.html" },
    { key: "moments", label: "Moments", href: "index.html#moments" },
    { key: "media", label: "Media", href: "index.html#media", children: [
      { label: "Fulfill The Series", href: "just-the-two-of-us.html" },
      { label: "Interviews", href: "index.html#media-interviews", homeAction: "data-open-interviews-nav" },
      { label: "Vlogs", href: "index.html#media-vlogs", homeAction: "data-open-vlogs-nav" },
      { label: "Soundtrack", href: "index.html#media-soundtrack", homeAction: "data-scroll-soundtrack-nav" }
    ] },
    { key: "blossoms", label: "Blossom", href: "community.html", children: [
      { label: "Beyond Language", href: "beyondlanguage.html", member: true },
      { label: "Fan Letters", href: "community.html#letters", member: true },
      { label: "Community Guidelines", href: "community-guidelines.html" },
      { label: "Submission Guidelines", href: "submission-guidelines.html" }
    ] },
    { key: "updates", label: "Updates", href: "index.html#updates" }
  ];
  const lock = '<svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
  const chevron = '<svg aria-hidden="true" viewBox="0 0 16 16"><path d="m4 6 4 4 4-4"></path></svg>';
  const el = (tag, cls, attrs = {}) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  };
  function mainLink(item, isMobile) {
    const cls = isMobile ? (item.children ? "ob-mobile-nav__parent-link" : "ob-mobile-nav__link") : "ob-nav__link";
    const link = el("a", cls, { href: item.href, "data-nav-key": item.key });
    link.textContent = item.label;
    return link;
  }
  function subLink(item, isMobile) {
    const link = el("a", isMobile ? "ob-mobile-submenu__link" : "ob-submenu__link", { href: item.href });
    if (home && item.homeAction) link.setAttribute(item.homeAction, "");
    if (item.member || !isMobile) {
      const label = el("span"); label.textContent = item.label;
      const arrow = el("span", "ob-submenu__arrow", { "aria-hidden": "true" });
      if (item.member) {
        link.setAttribute("data-member-nav", "");
        link.setAttribute("aria-label", `${item.label} (members only)`);
        arrow.setAttribute("data-member-nav-icon", "");
        arrow.innerHTML = lock;
      } else arrow.textContent = "→";
      link.append(label, arrow);
    } else link.textContent = item.label;
    return link;
  }
  function render(target, isMobile) {
    const fragment = document.createDocumentFragment();
    for (const item of menus) {
      const link = mainLink(item, isMobile);
      if (!item.children) { fragment.append(link); continue; }
      const group = el("div", isMobile ? "ob-mobile-nav__group" : "ob-nav__group", { "data-submenu-group": item.key });
      const parent = el("div", isMobile ? "ob-mobile-nav__parent-row" : "ob-nav__parent");
      const id = `${isMobile ? "mobile" : "desktop"}Submenu-${item.key}`;
      const toggle = el("button", isMobile ? "ob-mobile-nav__toggle" : "ob-nav__submenu-toggle", {
        type: "button", "aria-controls": id, "aria-expanded": "false",
        "aria-label": isMobile ? `Show ${item.label} links` : `Open ${item.label} submenu`
      });
      toggle.innerHTML = chevron;
      parent.append(link, toggle);
      const submenu = el("div", isMobile ? "ob-mobile-submenu" : "ob-submenu", { id });
      if (!isMobile) submenu.setAttribute("aria-label", `${item.label} submenu`);
      const inner = isMobile ? el("div", "ob-mobile-submenu__inner") : submenu;
      for (const child of item.children) inner.append(subLink(child, isMobile));
      if (isMobile) submenu.append(inner);
      group.append(parent, submenu);
      fragment.append(group);
    }
    target.replaceChildren(fragment);
  }
  render(desktop, false);
  render(mobile, true);
})();

// MNT-007B-R1: centralized seasonal entry point. Navigation above is unchanged.
(() => {
  if (!document.body.classList.contains("ob-global") ||
      !document.getElementById("siteHeader") ||
      !document.querySelector(".ob-site-footer") ||
      document.getElementById("ob-christmas-loader")) return;
  const source = document.currentScript?.src;
  if (!source) return;
  const script = document.createElement("script");
  script.id = "ob-christmas-loader";
  script.src = new URL("christmas.js?v=mnt007br1-snow2", source).href;
  script.async = true;
  document.head.append(script);
})();
