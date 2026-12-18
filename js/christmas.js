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

/* MNT-007B-R2 — edit ONLY this configuration to control the seasonal layer.
   Explicit Philippine offset: active 18 Dec through 6 Jan, inclusive.
   Set enabled:false for an immediate site-wide switch-off on next load. */
(() => {
  const CONFIG = Object.freeze({
    enabled: true,
    start: "2026-12-18T00:00:00+08:00",
    end: "2027-01-07T00:00:00+08:00",
    firstDanceMs: 5000,
    minIntervalMs: 45000,
    maxIntervalMs: 65000,
    danceMs: 3600,
    snowCount: 35,
    snowKey: "obsocph.christmas.2026.snowDisabled",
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
  const desktop = window.matchMedia("(min-width: 1101px) and (min-height: 500px)");
  const tablet = window.matchMedia("(min-width: 768px) and (min-height: 600px)");
  const assetBase = new URL("../assets/images/christmas/", source);
  const idleSrc = new URL("BabyBlossom_Christmas_Idle.webp", assetBase).href;
  const danceSrc = new URL("BabyBlossom_Christmas_Dance.webp", assetBase).href;
  const cssSrc = new URL("../css/christmas.css?v=mnt007br2a", source).href;
  let boundaryTimer = 0;
  let state = null;
  let dismissed = false;
  let snowDisabled = false;
  try { dismissed = sessionStorage.getItem(CONFIG.dismissKey) === "1"; } catch (_) {}
  try { snowDisabled = sessionStorage.getItem(CONFIG.snowKey) === "1"; } catch (_) {}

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
    // Golden-ratio distribution means the first 15/25/35 flakes all
    // cover the viewport, rather than putting the mobile subset at one edge.
    for (let i=0; i<CONFIG.snowCount; i++) {
      const flake = node("span", "ob-christmas-snow__flake");
      // Three six-arm crystal variants, inline SVG (no extra downloads).
      const ns = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(ns,"svg");
      svg.setAttribute("viewBox","0 0 24 24");
      svg.setAttribute("fill","none");
      svg.setAttribute("stroke","currentColor");
      svg.setAttribute("stroke-width","1.7");
      svg.setAttribute("stroke-linecap","round");
      svg.setAttribute("stroke-linejoin","round");
      const patterns = ["M12 12V2 M8 5l4 4 4-4", "M12 12V2 M8 4l4 4 4-4 M9 8l3 3 3-3", "M12 12V2 M9 3l3 3 3-3 M8 7l4 3 4-3"];
      for (let arm=0;arm<6;arm++) {
        const path=document.createElementNS(ns,"path");
        path.setAttribute("d",patterns[i%3]);
        path.setAttribute("transform",`rotate(${arm*60} 12 12)`);
        svg.append(path);
      }
      flake.append(svg);
      const x = 2 + ((i * .61803398875 + .071) % 1) * 96;
      const seconds = 9 + (i * 7 % 8);
      const delay = -seconds * ((i * .38196601125 + .17) % 1);
      flake.style.setProperty("--ob-snow-x", `${x.toFixed(2)}%`);
      flake.style.setProperty("--ob-snow-size", `${7 + (i * 7 % 6)}px`);
      flake.style.setProperty("--ob-snow-size-tablet", `${6 + (i * 5 % 6)}px`);
      flake.style.setProperty("--ob-snow-size-mobile", `${5 + (i * 5 % 5 + i % 5)}px`);
      flake.style.setProperty("--ob-snow-time", `${seconds}s`);
      flake.style.setProperty("--ob-snow-delay", `${delay.toFixed(3)}s`);
      flake.style.setProperty("--ob-snow-drift", `${(i%2 ? -1 : 1) * (12 + i * 11 % 27)}px`);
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
      controller, trims:[], positioned:[], snow:null, snowToggle:null, stage:null,
      css:null, observer:null, ready:false, loaded:false, failed:false,
      visible:false, walk:null, danceToken:0,
      schedule:0, danceTimer:0, scrollTimer:0, refreshTimer:0, cancelDecode:null,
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
        if (part === "footer") target.prepend(trim);
        else target.append(trim);
        s.trims.push(trim);
      }
      s.snow = makeSnow();
      // Independent preference: the snow control stays available after the
      // visitor dismisses Baby Blossom. Inline footer placement avoids overlap.
      const snowToggle = node("button","ob-christmas-snow-toggle",{
        type:"button","aria-label":"Toggle snowfall","aria-pressed":"true",title:"Toggle snowfall"
      });
      s.snowToggle = snowToggle;
      (footer.querySelector(".ob-footer__bottom p") || footer).append(snowToggle);
      snowToggle.addEventListener("click",() => {
        snowDisabled = !snowDisabled;
        try { sessionStorage.setItem(CONFIG.snowKey,snowDisabled ? "1" : "0"); } catch (_) {}
        syncSnow();
      },{signal});

      const stage = node("div","ob-christmas-mascot",{"aria-label":"Baby Blossom Christmas mascot","aria-hidden":"true","data-side":"left"});
      const play = node("button","ob-christmas-mascot__play",{type:"button","aria-label":"Make Baby Blossom dance",title:"Tap to dance",tabindex:"-1"});
      const img = node("img","",{alt:"",width:"300",height:"340",decoding:"async",draggable:"false"});
      const dismiss = node("button","ob-christmas-mascot__dismiss",{type:"button","aria-label":"Hide Baby Blossom for this tab",title:"Hide Baby Blossom",tabindex:"-1"});
      dismiss.textContent = "×";
      play.append(img);
      stage.append(play,dismiss);
      s.stage = stage; s.img = img; s.play = play; s.dismiss = dismiss;
      body.append(stage);
      img.addEventListener("load", () => {
        if (img.src === idleSrc) { s.loaded = true; queueRefresh(); }
      }, {signal});
      img.addEventListener("error", () => {
        if (img.src === danceSrc) { s.dancePromise = null; stopMotion(); }
        else { s.failed = true; suspend(); }
      }, {signal});
      // Do not request any mascot asset when the visitor already dismissed it.
      if (!dismissed) img.src = idleSrc;
      play.addEventListener("click", () => {
        if (!motion.matches && s.visible && s.stage.dataset.passive !== "true") dance();
      }, {signal});
      dismiss.addEventListener("click", event => {
        event.stopPropagation();
        dismissed = true;
        try { sessionStorage.setItem(CONFIG.dismissKey, "1"); } catch (_) {}
        clearTimeout(s.schedule);
        suspend();
      }, {signal});

      // Scrolling must never suspend or reparent the fixed mascot.
      // Re-evaluate its corner without removing it from the viewport.
      window.addEventListener("scroll",() => {
        // Wait for the scroll to settle before reading layout; the mascot itself stays visible.
        clearTimeout(s.scrollTimer);
        s.scrollTimer = setTimeout(queueRefresh,140);
      },{passive:true,signal});
      const onResize = () => { stopMotion(); queueRefresh(); };
      window.addEventListener("resize",onResize,{passive:true,signal});
      window.visualViewport?.addEventListener("resize",onResize,{signal});
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) { suspend(); stopSnow(); }
        else { reconcileSeason(); queueRefresh(); }
      }, {signal});
      document.addEventListener("fullscreenchange", () => { suspend(); queueRefresh(); }, {signal});
      document.addEventListener("focusin",queueRefresh,{signal});
      document.addEventListener("focusout",queueRefresh,{signal});
      // Native media events are captured; video and dialogs remain undisturbed.
      for (const event of ["play","playing","pause","ended"]) {
        document.addEventListener(event,queueRefresh,{capture:true,signal});
      }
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
      syncSnow();
      if (!dismissed) scheduleNext(CONFIG.firstDanceMs);
    }

    function overlayOpen() {
      if (document.hidden || document.fullscreenElement) return true;
      if (body.style.overflow === "hidden" ||
          Array.from(body.classList).some(name => /(?:modal|lightbox|access|menu|interviews|vlogs|moments|iv)-open$/.test(name))) return true;
      if (document.querySelector("dialog[open],#mobileMenu.is-open,#siteSearch.is-open")) return true;
      const active = document.activeElement;
      if (active && active.matches("input,textarea,select,[contenteditable='true']")) return true;
      if (active?.matches("iframe")) return true;
      if (Array.from(document.querySelectorAll("video")).some(el => !el.paused && !el.ended && visible(el))) return true;
      return Array.from(document.querySelectorAll("[role='dialog'][aria-modal='true'],[aria-modal='true']")).some(visible);
    }

    // R1: distinguish actual interactive/media blockers from ordinary text
    // and photos. A crowded layout cannot make the mascot disappear.
    function protectedRects(includePhotos = false) {
      let selector = "video,iframe,object,embed,a[href],button,input,textarea,select,summary,[role='button'],[contenteditable='true'],[class*='countdown']";
      if (includePhotos) selector += ",img,canvas,.hero-background,.hero-art,.community-hero-media,.iv-hero";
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
      updateControls();
    }
    function updateControls() {
      const passive = s.stage.dataset.passive === "true";
      const walking = s.stage.dataset.walking === "true";
      s.play.tabIndex = s.visible && !motion.matches && !passive && !walking ? 0 : -1;
      s.play.disabled = motion.matches || passive || walking;
      s.dismiss.tabIndex = s.visible && !walking ? 0 : -1;
      s.dismiss.disabled = walking;
    }
    function setPassive(passive) {
      s.stage.dataset.passive = String(passive);
      updateControls();
    }
    function cornerRect(side) {
      const current = s.stage.dataset.side || "left";
      s.stage.dataset.side = side;
      const rect = s.stage.getBoundingClientRect();
      s.stage.dataset.side = current;
      return rect;
    }
    function opposite(side) { return side === "right" ? "left" : "right"; }
    function refresh() {
      s.refreshTimer = 0;
      if (state !== s || !s.ready) return;
      if (!withinSeason()) { reconcileSeason(); return; }
      const overlay = overlayOpen();
      syncSnow(overlay);
      if (dismissed || !s.loaded || s.failed || overlay) {
        suspend();
        return;
      }
      if (s.walk) return;
      const blockers = protectedRects();
      const preferred = s.stage.dataset.side || "left";
      const current = cornerRect(preferred);
      const other = cornerRect(opposite(preferred));
      // Keep the corner fixed on phones during ordinary scroll. Only a
      // real interactive obstruction may trigger a side switch.
      if (!safe(current,blockers) && safe(other,blockers)) {
        s.stage.dataset.side = opposite(preferred);
      }
      setPassive(!safe(s.stage.getBoundingClientRect(),blockers));
      setVisible(true);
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
      if (s.stage) { delete s.stage.dataset.walking; updateControls(); }
      s.dancing = false;
      if (s.img && s.img.src === danceSrc) s.img.src = idleSrc;
    }
    function suspend() {
      if (s.visible || s.walk || s.dancing || s.pending) stopMotion();
      if (s.stage) setVisible(false);
    }
    function stopSnow() {
      s.snow?.classList.remove("ob-christmas-snow--falling");
    }
    function syncSnow(overlay = overlayOpen()) {
      if (!s.snow) return;
      const allowed = !snowDisabled && !motion.matches;
      const falling = allowed && !overlay && withinSeason();
      s.snow.classList.toggle("ob-christmas-snow--falling",falling);
      if (s.snowToggle) {
        const pressed = String(allowed);
        if (s.snowToggle.getAttribute("aria-pressed") !== pressed) {
          s.snowToggle.setAttribute("aria-pressed",pressed);
        }
        const label = allowed ? "❄ Snow: On" : "❄ Snow: Off";
        if (s.snowToggle.textContent !== label) s.snowToggle.textContent = label;
        s.snowToggle.disabled = motion.matches;
        s.snowToggle.title = motion.matches ? "Disabled by your reduced-motion preference" : "Toggle snowfall";
      }
    }
    function scheduleNext(delay) {
      clearTimeout(s.schedule);
      if (dismissed || state !== s) return;
      s.schedule = setTimeout(async () => {
        if (state !== s) return;
        if (s.visible && !motion.matches && !overlayOpen() && !s.pending && !s.dancing && !s.walk) {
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
      if (s.walk) { s.walk.cancel(); s.walk = null; delete s.stage.dataset.walking; updateControls(); }
      const token = ++s.danceToken;
      s.pending = true;
      const ok = await preloadDance();
      if (state !== s || token !== s.danceToken) return;
      s.pending = false;
      if (!ok || dismissed || !s.visible || motion.matches || overlayOpen()) return;
      s.dancing = true;
      s.img.src = danceSrc;
      s.danceTimer = setTimeout(() => { stopMotion(); queueRefresh(); },CONFIG.danceMs);
    }
    async function walkThenDance() {
      // Desktop crosses between opposite corners. Tablets take a shorter
      // out-and-back stroll. Phones stay docked, then dance in place.
      // On a crowded path use a fade-and-reappear instead of walking over
      // photos or controls; no collision check can permanently hide the mascot.
      if ((desktop.matches || tablet.matches) && window.innerWidth > 760 &&
          typeof s.stage.animate === "function") {
        const side = s.stage.dataset.side || "left";
        const other = opposite(side);
        const r = s.stage.getBoundingClientRect();
        const target = cornerRect(other);
        const full = desktop.matches;
        const delta = full ? target.left-r.left :
          (side === "right" ? -1 : 1)*Math.min(150,Math.max(0,window.innerWidth-r.width-32));
        const sweep = {left:Math.min(r.left,r.left+delta),right:Math.max(r.right,r.right+delta),
          top:r.top-5,bottom:r.bottom,width:r.width+Math.abs(delta),height:r.height+5};
        const clearPath = Math.abs(delta)>20 && safe(sweep,protectedRects(true));
        if (clearPath || full) {
          s.stage.dataset.walking = "true";
          updateControls();
          const frames = [];
          const count = full ? 20 : 10;
          if (clearPath) {
            for (let i=0;i<=count;i++) {
              const t=i/count;
              const progress=full?t:1-Math.abs(2*t-1);
              const bounce=(i===0||i===count)?0:(i%2?-5:0);
              frames.push({transform:`translate3d(${delta*progress}px,${bounce}px,0)`});
            }
          } else {
            frames.push({transform:"translate3d(0,0,0)",opacity:1,offset:0},
              {transform:"translate3d(0,0,0)",opacity:0,offset:.42},
              {transform:`translate3d(${delta}px,0,0)`,opacity:0,offset:.58},
              {transform:`translate3d(${delta}px,0,0)`,opacity:1,offset:1});
          }
          const duration = clearPath ? (full ? Math.min(8500,Math.max(3600,Math.abs(delta)*6)) : 3200) : 750;
          const walk = s.walk = s.stage.animate(frames,{duration,easing:"linear",fill:"forwards"});
          try { await walk.finished; } catch (_) { return; }
          if (s.walk !== walk || state !== s) return;
          if (full) s.stage.dataset.side = other;
          s.walk = null;
          walk.cancel();
          delete s.stage.dataset.walking;
          setPassive(!safe(s.stage.getBoundingClientRect(),protectedRects()));
          updateControls();
          if (state !== s || !s.visible || overlayOpen()) return;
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
    s.snow?.remove();
    s.snowToggle?.remove();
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
