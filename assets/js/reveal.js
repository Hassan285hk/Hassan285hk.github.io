/* ============================================================
   REVEAL — the scroll-triggered "activation" system.

   ScrollReveal          base: fades and slides an element in, once
   RoboticCardReveal     cards and key trays: assemble, then get scanned
   SectionHeadingReveal  headings: words rise, a light sweep passes, the
                         orange keyword powers on

   Each element plays a single time. Elements entering together are
   staggered by position; ones the visitor jumped past appear instantly.
   Styles are in assets/css/reveal.css.
   ============================================================ */
class ScrollReveal {
  static STAGGER = 60;      // ms between cards entering together
  static MAX_STAGGER = 4;   // cap, so nobody waits on a long row
  static items = new WeakMap();
  static observer = new IntersectionObserver((entries) => ScrollReveal.onEnter(entries), {
    // The huge top margin makes anything already scrolled past count as "entered"
    rootMargin: "100000px 0px -7% 0px",
  });

  /** How long until the entrance has finished and its styles can be dropped. */
  duration = 900;

  constructor(el) {
    this.el = el;
    ScrollReveal.items.set(el, this);
    ScrollReveal.observer.observe(el);
  }

  static onEnter(entries) {
    const entered = entries.filter((e) => e.isIntersecting);
    entered.forEach((e) => ScrollReveal.observer.unobserve(e.target));
    const inView = [];
    entered.forEach((e) => {
      const item = ScrollReveal.items.get(e.target);
      if (prefersReducedMotion || e.boundingClientRect.bottom < 0) item.settle();
      else inView.push({ item, rect: e.boundingClientRect });
    });
    // Cards take turns; headings and rails always start straight away
    let turn = 0;
    inView
      .sort((a, b) => a.rect.top - b.rect.top || a.rect.left - b.rect.left)
      .forEach(({ item, rect }) => {
        const slot = item instanceof RoboticCardReveal ? Math.min(turn++, ScrollReveal.MAX_STAGGER) : 0;
        item.play(slot * ScrollReveal.STAGGER, rect);
      });
  }

  play(delay) {
    this.el.style.setProperty("--delay", `${delay}ms`);
    this.el.classList.add("in-view");
    this.el.querySelectorAll("[data-count]").forEach(countUp);
    // Dropping the animation stops it replaying when a tab is hidden and shown again
    setTimeout(() => this.settle(), delay + this.duration);
  }

  /** Final resting state, with no animation attached. */
  settle() {
    this.el.classList.add("in-view", "settled");
  }
}

class RoboticCardReveal extends ScrollReveal {
  duration = this.el.classList.contains("tray") ? 2000 : 1300;

  play(delay, rect) {
    // Slide in from the nearer side; centred or full-width cards rise instead
    const offset = (rect.left + rect.width / 2) / innerWidth - 0.5;
    const side = Math.abs(offset) < 0.08 ? 0 : Math.sign(offset);
    const reach = innerWidth < 760 ? 16 : 34;
    this.el.style.setProperty("--dx", `${side * reach}px`);
    this.el.style.setProperty("--dy", side ? "16px" : "30px");
    this.el.style.setProperty("--tilt", `${side * 1.4}deg`);

    this.scan = document.createElement("span");
    this.scan.className = "robo-scan";
    this.scan.style.setProperty("--h", `${Math.round(rect.height)}px`);
    this.scan.setAttribute("aria-hidden", "true");
    this.el.append(this.scan);
    super.play(delay);
  }

  settle() {
    this.scan?.remove();
    super.settle();
  }
}

class SectionHeadingReveal extends ScrollReveal {
  duration = 1700;

  constructor(el) {
    super(el);
    let i = 0;
    const wrap = (node) => [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.ELEMENT_NODE) return wrap(child);
      if (child.nodeType !== Node.TEXT_NODE) return;
      const parts = document.createDocumentFragment();
      child.textContent.split(/(\s+)/).forEach((part) => {
        if (!part.trim()) return parts.append(part);
        const word = document.createElement("span"), inner = document.createElement("span");
        word.className = "word";
        inner.textContent = part;
        inner.style.setProperty("--i", i++);
        word.append(inner);
        parts.append(word);
      });
      child.replaceWith(parts);
    });
    wrap(el);
  }
}

/** Register anything not yet registered. Safe to call again after re-rendering. */
function observeReveals(root = document) {
  const add = (selector, Type) => root.querySelectorAll(selector).forEach((el) => {
    if (!ScrollReveal.items.has(el) && !el.classList.contains("in-view")) new Type(el);
  });
  add(".reveal:is(.card, .tray)", RoboticCardReveal);
  add("[data-split]", SectionHeadingReveal);
  add(".reveal", ScrollReveal);
}

/** Section "stages": a rail that powers up above each one, and the side HUD. */
function initStages() {
  const sections = [...document.querySelectorAll("main > section")];
  sections.slice(1).forEach((section) => {
    const rail = document.createElement("span");
    rail.className = "stage-rail reveal";
    rail.setAttribute("aria-hidden", "true");
    section.prepend(rail);
    section.querySelectorAll(".eyebrow, .section-sub, .tabs").forEach((el) => el.classList.add("reveal"));
  });

  const hud = document.getElementById("stageHud");
  hud.innerHTML = sections.map(() => "<i></i>").join("");
  const observer = new IntersectionObserver((entries) => entries.forEach((e) => {
    hud.children[sections.indexOf(e.target)].classList.toggle("on", e.isIntersecting);
  }), { rootMargin: "-50% 0px -50% 0px" });
  sections.forEach((s) => observer.observe(s));
}
