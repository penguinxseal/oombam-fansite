/**
 * OOMBAM FANSITE
 * ------------------------------------------------
 * Developed by: ObsocPH x Ben10 Admins
 * Developer / Maintainer: B9
 * Community: OomBam Society Philippines (OBSocPH)
 *
 * Independent, fan-made archive dedicated to
 * celebrating Oom Eisaya and Bam Saralee.
 * © 2026 OomBam Fansite Contributors
 * ------------------------------------------------
 */

"use strict";

/* MNT-007B — edit ONLY this configuration to control the seasonal layer.
   Explicit Philippine offset: active 18 Dec through 6 Jan, inclusive.
   Set enabled:false for an immediate site-wide switch-off on next load. */
(() => {
  const CONFIG = Object.freeze({
    enabled: true,
    start: "2026-12-18T00:00:00+08:00",
    end: "2027-01-07T00:00:00+08:00",
    firstDanceMs: 8500,
    minIntervalMs: 60000,
    maxIntervalMs: 90000,
    danceMs: 3600,
    snowMs: 4800,
    dismissKey: "obsocph.christmas.2026.mascotHidden"
  });

  const root = document.documentElement;
  const body = document.body;
  const header = document.getElementById("siteHeader");
  const footer = document.querySelector(".ob-site-footer");
  const source = document.currentScript?.src;
  if (!CONFIG.enabled || !source || !header || !footer ||
      !body?.classList.contains("ob-global") ||
      root.hasAttribute("data-ob-christmas-mounted")) return;

  const starts = Date.parse(CONFIG.start);
  const ends = Date.parse(CONFIG.end);
  if (!Number.isFinite(starts) || !Number.isFinite(ends) || starts >= ends) return;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const desktop = window.matchMedia("(min-width: 1101px) and (min-height: 650px)");
  const assetBase = new URL("../assets/images/christmas/", source);
  const idleSrc = new URL("BabyBlossom_Christmas_Idle.webp", assetBase).href;
  const danceSrc = new URL("BabyBlossom_Christmas_Dance.webp", assetBase).href;
  const cssSrc = new URL("../css/christmas.css?v=mnt007b", source).href;
  let boundaryTimer = 0;
  let state = null;
  let dismissed = false;
  try { dismissed = sessionStorage.getItem(CONFIG.dismissKey) === "1"; } catch (_) {}

  const node = (tag, className, attributes = {}) => {
    const e = document.createElement(tag);
    e.className = className;
    for (const [key, value] of Object.entries(attributes)) e.setAttribute(key, value);
    return e;
  };
  const withinSeason = () => Date.now() >= starts && Date.now() < ends;
  const visible = el => {
    if (!el || el.closest("[hidden],[aria-hidden='true']")) return false;
    if (typeof el.checkVisibility === "function" &&
        !el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true,opacityProperty:true,visibilityProperty:true})) return false;
    const style = getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) !== 0;
  };
  const overlaps = (a,b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  const makeSnow = () => {
    const snow = node("div", "ob-christmas-snow", {"aria-hidden":"true"});
    for (let i=0; i<10; i++) {
      const flake = node("span", "ob-christmas-snow__flake");
      const offset = 3 + i % 5 * 2;
      flake.style.setProperty("--ob-snow-x", i % 2 ? `calc(100% - ${offset}px)` : `${offset}px`);
      flake.style.setProperty("--ob-snow-size", `${2 + i % 3}px`);
      flake.style.setProperty("--ob-snow-time", `${3.7 + (i % 3) * .25}s`);
      flake.style.setProperty("--ob-snow-delay", `${(i % 4) * .16}s`);
      flake.style.setProperty("--ob-snow-drift", i % 2 ? "-3px" : "3px");
      snow.append(flake);
    }
    body.append(snow);
    return snow;
  };

  function mount() {
    if (state || !withinSeason()) return;
    root.setAttribute("data-ob-christmas-mounted", "");
    const controller = new AbortController();
    const {signal} = controller;
    const s = state = {
      controller, trims:[], positioned:[], snow:null, stage:null, dock:null,
      css:null, observer:null, ready:false, loaded:false, failed:false,
      scrolling:false, visible:false, walk:null, walkSweep:null, danceToken:0,
      schedule:0, danceTimer:0, snowTimer:0, scrollTimer:0, refreshTimer:0, cancelDecode:null,
      dancePromise:null, dancing:false, pending:false
    };

    // Fail closed: only add decorations after the isolated stylesheet loads.
    const link = node("link", "", {rel:"stylesheet", href:cssSrc, id:"ob-christmas-css"});
    s.css = link;
    link.addEventListener("load", setup, {once:true, signal});
    link.addEventListener("error", () => unmount(), {once:true, signal});
    document.head.append(link);

    function setup() {
      if (state !== s || !withinSeason()) { reconcileSeason(); return; }
      s.ready = true;
      root.classList.add("ob-christmas-active");
      for (const [target,part] of [[header,"header"],[footer,"footer"]]) {
        if (getComputedStyle(target).position === "static") {
          target.classList.add("ob-christmas-trim-parent");
          s.positioned.push(target);
        }
        const trim = node("span", `ob-christmas-trim ob-christmas-trim--${part}`, {"aria-hidden":"true"});
        target.append(trim);
        s.trims.push(trim);
      }
      s.snow = makeSnow();

      const stage = node("div","ob-christmas-mascot",{"aria-label":"Baby Blossom Christmas mascot","aria-hidden":"true","data-side":"left"});
      const play = node("button","ob-christmas-mascot__play",{type:"button","aria-label":"Make Baby Blossom dance",title:"Tap to dance",tabindex:"-1"});
      const img = node("img","",{alt:"",width:"300",height:"340",decoding:"async",draggable:"false"});
      const dismiss = node("button","ob-christmas-mascot__dismiss",{type:"button","aria-label":"Hide Baby Blossom for this tab",title:"Hide Baby Blossom",tabindex:"-1"});
      dismiss.textContent = "×";
      play.append(img);
      stage.append(play,dismiss);
      s.stage = stage; s.img = img; s.play = play; s.dismiss = dismiss;
      if (!dismissed) {
        // Seasonal fallback has its own small footer space; it never overlays existing footer content.
        s.dock = node("div","ob-christmas-dock",{"aria-label":"Baby Blossom resting spot"});
        footer.append(s.dock);
      }
      body.append(stage);
      img.addEventListener("load", () => {
        if (img.src === idleSrc) { s.loaded = true; queueRefresh(); }
      }, {signal});
      img.addEventListener("error", () => {
        if (img.src === danceSrc) { s.dancePromise = null; stopMotion(); }
        else { s.failed = true; suspend(); s.dock?.setAttribute("hidden",""); }
      }, {signal});
      // Do not request any mascot asset when the visitor already dismissed it.
      if (!dismissed) img.src = idleSrc;
      play.addEventListener("click", () => {
        if (!motion.matches && s.visible) dance();
      }, {signal});
      dismiss.addEventListener("click", event => {
        event.stopPropagation();
        dismissed = true;
        try { sessionStorage.setItem(CONFIG.dismissKey, "1"); } catch (_) {}
        clearTimeout(s.schedule);
        suspend();
        stopSnow();
        s.dock?.setAttribute("hidden","");
      }, {signal});

      window.addEventListener("scroll", () => {
        if (dismissed) return;
        s.scrolling = true;
        suspend();
        clearTimeout(s.scrollTimer);
        s.scrollTimer = setTimeout(() => { s.scrolling = false; queueRefresh(); }, 180);
      }, {passive:true,signal});
      const onResize = () => { suspend(); queueRefresh(); };
      window.addEventListener("resize",onResize,{passive:true,signal});
      window.visualViewport?.addEventListener("resize",onResize,{signal});
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) { suspend(); stopSnow(); }
        else { reconcileSeason(); queueRefresh(); }
      }, {signal});
      document.addEventListener("fullscreenchange", () => { suspend(); queueRefresh(); }, {signal});
      document.addEventListener("focusin",queueRefresh,{signal});
      document.addEventListener("focusout",queueRefresh,{signal});
      document.addEventListener("load",event => {
        if (event.target instanceof HTMLImageElement && !stage.contains(event.target)) queueRefresh();
      }, {capture:true,signal});
      motion.addEventListener("change",() => { stopMotion(); stopSnow(); queueRefresh(); }, {signal});
      s.observer = new MutationObserver(records => {
        // Respond to dialog/menu visibility and body locks, not routine countdown changes.
        if (records.some(({target}) => target === body ||
          (target instanceof Element && !stage.contains(target) &&
            target.matches("dialog,[role='dialog'],[aria-modal],#mobileMenu,#siteSearch,[aria-hidden],[aria-expanded], [class*='modal'],[class*='lightbox']")))) queueRefresh();
      });
      s.observer.observe(body,{subtree:true,attributes:true,attributeFilter:["class","style","hidden","open","aria-hidden","aria-expanded"]});

      queueRefresh();
      if (!dismissed && !motion.matches) snowBurst();
      if (!dismissed) scheduleNext(CONFIG.firstDanceMs);
    }

    function overlayOpen() {
      if (document.hidden || document.fullscreenElement) return true;
      if (body.style.overflow === "hidden" ||
          Array.from(body.classList).some(name => /(?:modal|lightbox|access|menu|interviews|vlogs|moments|iv)-open$/.test(name))) return true;
      if (document.querySelector("dialog[open],#mobileMenu.is-open,#siteSearch.is-open")) return true;
      const active = document.activeElement;
      if (active && active.matches("input,textarea,select,[contenteditable='true']")) return true;
      return Array.from(document.querySelectorAll("[role='dialog'][aria-modal='true'],[aria-modal='true']")).some(visible);
    }

    // Safety: never cover visible image/media, a control or readable copy.
    // Choose a free corner; when neither fits, remain hidden until the layout changes.
    function protectedRects() {
      const selector = "img,video,iframe,canvas,object,embed,a[href],button,input,textarea,select,summary,[role='button'],[contenteditable='true'],h1,h2,h3,h4,h5,h6,p,label,li,blockquote,figcaption, .hero-background,.hero-art,.community-hero-media,.iv-hero,[class*='countdown']";
      const result = [];
      const view = {left:0,top:0,right:window.innerWidth,bottom:window.innerHeight};
      for (const e of document.querySelectorAll(selector)) {
        if (s.stage.contains(e) || e.closest(".ob-christmas-snow")) continue;
        const r = e.getBoundingClientRect();
        if (r.width && r.height && overlaps(r,view) && visible(e)) result.push(r);
      }
      return result;
    }
    function safe(rect, blockers) {
      return rect.width > 0 && rect.height > 0 &&
        rect.left >= 0 && rect.top >= 0 && rect.right <= window.innerWidth &&
        rect.bottom <= window.innerHeight &&
        !blockers.some(r => overlaps(rect,r));
    }
    function setVisible(show) {
      s.visible = show;
      s.stage.classList.toggle("ob-christmas-mascot--visible",show);
      if (s.stage.getAttribute("aria-hidden") !== String(!show)) s.stage.setAttribute("aria-hidden",String(!show));
      if (!show && s.stage.contains(document.activeElement)) document.activeElement?.blur();
      s.play.tabIndex = show && !motion.matches ? 0 : -1;
      s.play.disabled = motion.matches;
      s.dismiss.tabIndex = show ? 0 : -1;
    }
    function dockMascot() {
      if (!s.dock || s.dock.hasAttribute("hidden")) return false;
      if (s.stage.parentNode !== s.dock) {
        s.stage.dataset.docked = "true";
        s.dock.append(s.stage);
      }
      const rect = s.stage.getBoundingClientRect();
      return rect.top >= 0 && rect.bottom <= window.innerHeight &&
        rect.left >= 0 && rect.right <= window.innerWidth && rect.width > 0;
    }
    function floatMascot() {
      if (s.stage.parentNode !== body) {
        s.stage.removeAttribute("data-docked");
        body.append(s.stage);
      }
    }
    function refresh() {
      s.refreshTimer = 0;
      if (state !== s || !s.ready) return;
      if (!withinSeason()) { reconcileSeason(); return; }
      if (dismissed || !s.loaded || s.failed || s.scrolling || overlayOpen()) {
        suspend();
        if (overlayOpen()) stopSnow();
        return;
      }
      const blockers = protectedRects();
      const dockRect = s.dock?.getBoundingClientRect();
      const dockInView = dockRect && dockRect.height > 0 &&
        dockRect.top >= 0 && dockRect.bottom <= window.innerHeight;
      if (s.walk || s.dancing || s.pending) {
        if (!safe(s.walkSweep || s.stage.getBoundingClientRect(),blockers)) suspend();
        else return;
      }
      // Prefer the resting spot once the footer is on screen: no floating mascot over footer links.
      if (dockInView && dockMascot()) { setVisible(true); return; }
      floatMascot();
      const preferred = s.stage.dataset.side || "left";
      for (const side of [preferred,preferred === "left" ? "right" : "left"]) {
        s.stage.dataset.side = side;
        if (safe(s.stage.getBoundingClientRect(),blockers)) { setVisible(true); return; }
      }
      if (dockMascot()) setVisible(true);
      else suspend();
    }
    function queueRefresh() {
      if (!s.ready || s.refreshTimer) return;
      s.refreshTimer = setTimeout(refresh,100);
    }
    function stopMotion() {
      ++s.danceToken;
      clearTimeout(s.danceTimer);
      s.pending = false;
      s.walk?.cancel();
      s.walk = null;
      s.walkSweep = null;
      s.dancing = false;
      if (s.img && s.img.src === danceSrc) s.img.src = idleSrc;
    }
    function suspend() {
      if (s.visible || s.walk || s.dancing || s.pending) stopMotion();
      if (s.stage) setVisible(false);
    }
    function stopSnow() {
      clearTimeout(s.snowTimer);
      s.snow?.classList.remove("ob-christmas-snow--falling");
    }
    function snowBurst() {
      if (motion.matches || dismissed || overlayOpen() || !s.snow) return;
      stopSnow();
      s.snow.classList.add("ob-christmas-snow--falling");
      s.snowTimer = setTimeout(stopSnow,CONFIG.snowMs);
    }
    function scheduleNext(delay) {
      clearTimeout(s.schedule);
      if (dismissed || state !== s) return;
      s.schedule = setTimeout(async () => {
        if (state !== s) return;
        if (s.visible && !motion.matches && !overlayOpen() && !s.scrolling && !s.pending && !s.dancing && !s.walk) {
          await walkThenDance();
        }
        scheduleNext(CONFIG.minIntervalMs + Math.random() * (CONFIG.maxIntervalMs-CONFIG.minIntervalMs));
      },delay);
    }
    function preloadDance() {
      if (!s.dancePromise) {
        s.dancePromise = new Promise(resolve => {
          const image = new Image();
          let settled = false;
          let timer = 0;
          const finish = ok => {
            if (settled) return; settled = true; clearTimeout(timer);
            s.cancelDecode = null; image.onload = null; image.onerror = null; resolve(ok);
          };
          s.cancelDecode = () => finish(false);
          image.onload = () => finish(true);
          image.onerror = () => finish(false);
          timer = setTimeout(() => finish(false),5000);
          image.src = danceSrc;
        }).then(ok => { if (!ok) s.dancePromise = null; return ok; });
      }
      return s.dancePromise;
    }
    async function dance() {
      if (state !== s || dismissed || motion.matches || !s.visible || s.pending || s.dancing || overlayOpen()) return;
      if (s.walk) { s.walk.cancel(); s.walk = null; s.walkSweep = null; }
      const token = ++s.danceToken;
      s.pending = true;
      const ok = await preloadDance();
      if (state !== s || token !== s.danceToken) return;
      s.pending = false;
      if (!ok || dismissed || !s.visible || motion.matches || overlayOpen() || s.scrolling) return;
      s.dancing = true;
      s.img.src = danceSrc;
      snowBurst();
      s.danceTimer = setTimeout(() => { stopMotion(); queueRefresh(); },CONFIG.danceMs);
    }
    async function walkThenDance() {
      // A short playful stroll only in a completely free lower-edge lane.
      // Tablet and phone stay docked to protect their limited content area.
      if (desktop.matches && s.stage.dataset.docked !== "true" && typeof s.stage.animate === "function") {
        const r = s.stage.getBoundingClientRect();
        const distance = s.stage.dataset.side === "right" ? -116 : 116;
        const sweep = {left:Math.min(r.left,r.left+distance),right:Math.max(r.right,r.right+distance),
          top:r.top-5,bottom:r.bottom,width:r.width+Math.abs(distance),height:r.height+5};
        if (safe(sweep,protectedRects())) {
          const frames = [{transform:"translate3d(0,0,0)"}];
          for (let i=1;i<=8;i++) {
            const phase = i <= 4 ? i/4 : (8-i)/4;
            frames.push({transform:`translate3d(${distance*phase}px,${i%2?-4:0}px,0)`});
          }
          s.walkSweep = sweep;
          const walk = s.walk = s.stage.animate(frames,{duration:3200,easing:"linear"});
          try { await walk.finished; } catch (_) { return; }
          if (s.walk === walk) { s.walk = null; s.walkSweep = null; }
          if (state !== s || !s.visible || s.scrolling || overlayOpen()) return;
        }
      }
      await dance();
    }

    s.stop = () => {
      suspend(); stopSnow();
      clearTimeout(s.schedule); clearTimeout(s.scrollTimer); clearTimeout(s.refreshTimer);
      // Do not strand the preload promise when suspending/tearing down.
      s.cancelDecode?.();
    };
  }

  function unmount() {
    const s = state;
    if (!s) return;
    state = null;
    s.stop?.();
    s.controller.abort();
    s.observer?.disconnect();
    s.stage?.remove();
    s.dock?.remove();
    s.snow?.remove();
    for (const trim of s.trims) trim.remove();
    for (const target of s.positioned) target.classList.remove("ob-christmas-trim-parent");
    s.css?.remove();
    root.classList.remove("ob-christmas-active");
    root.removeAttribute("data-ob-christmas-mounted");
  }
  function reconcileSeason() {
    clearTimeout(boundaryTimer);
    const now = Date.now();
    if (now >= starts && now < ends) {
      mount();
      boundaryTimer = setTimeout(reconcileSeason,Math.min(ends-now,2147483647));
    } else {
      unmount();
      if (now < starts) boundaryTimer = setTimeout(reconcileSeason,Math.min(starts-now,2147483647));
    }
  }
  // BFCache and tab wake-up re-evaluate the date, including an already-open page.
  window.addEventListener("pageshow",reconcileSeason);
  document.addEventListener("visibilitychange",reconcileSeason);
  reconcileSeason();
})();
