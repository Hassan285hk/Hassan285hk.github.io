/* ============================================================
   MOTION — loader, counters, hero lens, background mesh, pointer effects.
   Scroll reveals live in reveal.js.
   Everything here is optional: with reduced motion the page is
   fully visible and static.
   ============================================================ */
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Run `fn` at most once per frame. */
function perFrame(fn) {
  let queued = false;
  return () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; fn(); });
  };
}

/* ---------- Loader: leaves as soon as fonts are ready, 1.4s at most ---------- */
function initLoader() {
  const done = () => {
    document.getElementById("loader").classList.add("hide");
    document.documentElement.classList.add("ready");
  };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  Promise.race([Promise.all([document.fonts.ready, wait(prefersReducedMotion ? 0 : 500)]), wait(1400)]).then(done);
}

/** Pause looping animations in sections that are scrolled out of view. */
function initSleep() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((e) => e.target.classList.toggle("is-asleep", !e.isIntersecting));
  });
  ["home", "services"].forEach((id) => observer.observe(document.getElementById(id)));
}

function countUp(el) {
  const target = +el.dataset.count;
  if (prefersReducedMotion) return;
  const start = performance.now(), duration = 1100;
  (function step(now) {
    const t = Math.min(1, Math.max(0, (now - start) / duration));
    el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
    if (t < 1) requestAnimationFrame(step);
  })(start);
}

/* ---------- Hero role: typed text, needle and role buttons share one state ---------- */
function initRoles() {
  const text = document.getElementById("typedRole");
  const core = document.getElementById("heroCore");
  const needle = document.getElementById("coreNeedle");
  const buttons = [...core.querySelectorAll(".core-role")];
  let role = 0, turn = roleAngle(0), chars = ROLES[0].length, deleting = true, timer;

  function show(next) {
    role = next % ROLES.length;
    const delta = ((roleAngle(role) - turn + 540) % 360 + 360) % 360 - 180; // take the short way round
    turn += delta;
    needle.style.rotate = `${turn}deg`;
    buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === role)));
    if (prefersReducedMotion) { text.textContent = ROLES[role]; return; }
    core.querySelectorAll(".core-lid").forEach((lid) => lid.animate(
      { transform: ["scaleY(0)", "scaleY(1)", "scaleY(0)"] }, { duration: 340, easing: "ease-in-out" },
    ));
    chars = 0; deleting = false;
    schedule(60);
  }
  function schedule(ms) { clearTimeout(timer); timer = setTimeout(tick, ms); }
  function tick() {
    chars += deleting ? -1 : 1;
    text.textContent = ROLES[role].slice(0, chars) || "\u200b";
    if (deleting && chars <= 0) return show(role + 1);
    if (!deleting && chars >= ROLES[role].length) { deleting = true; return schedule(2200); }
    schedule(deleting ? 32 : 70);
  }
  buttons.forEach((b, i) => b.addEventListener("click", () => show(i)));
  needle.style.rotate = `${turn}deg`;
  if (!prefersReducedMotion) schedule(2600);
}

/* ---------- Neural mesh behind the hero; sleeps when off screen ---------- */
function initMeshCanvas() {
  if (prefersReducedMotion) return;
  const canvas = document.getElementById("meshCanvas");
  const ctx = canvas.getContext("2d");
  const LINK = 140;
  let w = 0, h = 0, nodes = [], visible = false, raf = 0;

  function resize() {
    const box = canvas.getBoundingClientRect(), ratio = Math.min(devicePixelRatio, 1.5);
    if (Math.round(box.width) === w && Math.abs(box.height - h) < 120 && nodes.length) return; // ignore mobile URL-bar resizes
    w = Math.round(box.width); h = Math.round(box.height);
    canvas.width = w * ratio; canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    nodes = Array.from({ length: Math.min(54, Math.floor((w * h) / 24000)) }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
    }));
  }
  function frame() {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "#ff6b1a"; ctx.fillStyle = "#ff8c32";
    nodes.forEach((a, i) => {
      a.x += a.vx; a.y += a.vy;
      if (a.x < 0 || a.x > w) a.vx *= -1;
      if (a.y < 0 || a.y > h) a.vy *= -1;
      for (let j = i + 1; j < nodes.length; j++) {
        const dist = Math.hypot(a.x - nodes[j].x, a.y - nodes[j].y);
        if (dist > LINK) continue;
        ctx.globalAlpha = 0.16 * (1 - dist / LINK);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke();
      }
      ctx.globalAlpha = 0.45;
      ctx.beginPath(); ctx.arc(a.x, a.y, 1.4, 0, Math.PI * 2); ctx.fill();
    });
    raf = requestAnimationFrame(frame);
  }
  function sync() {
    cancelAnimationFrame(raf);
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(canvas);
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("resize", perFrame(resize));
  resize();
}

/* ---------- Pointer effects: card spotlight, hero parallax, cursor ring ---------- */
function initPointerEffects() {
  if (!canHover) return;

  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest?.(".card");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  }, { passive: true });

  if (prefersReducedMotion) return;

  const hero = document.getElementById("home");
  const core = document.getElementById("heroCore"), iris = document.getElementById("coreIris");
  hero.addEventListener("pointermove", (e) => {
    const r = core.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const pull = Math.min(1, Math.hypot(dx, dy) / 420) * r.width * 0.055, angle = Math.atan2(dy, dx);
    iris.style.translate = `${Math.cos(angle) * pull}px ${Math.sin(angle) * pull}px`;
  }, { passive: true });

  document.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      btn.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.12}px ${(e.clientY - r.top - r.height / 2) * 0.18}px`;
    });
    btn.addEventListener("pointerleave", () => { btn.style.translate = ""; });
  });

  // The ring trails the native cursor and stops its loop once it catches up.
  const ring = document.getElementById("cursorRing");
  let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
  const follow = () => {
    x += (tx - x) * 0.2; y += (ty - y) * 0.2;
    ring.style.transform = `translate(${x}px, ${y}px)`;
    raf = Math.hypot(tx - x, ty - y) > 0.2 ? requestAnimationFrame(follow) : 0;
  };
  document.addEventListener("pointermove", (e) => {
    tx = e.clientX; ty = e.clientY;
    if (!ring.classList.contains("on")) { x = tx; y = ty; ring.classList.add("on"); }
    ring.classList.toggle("hovered", Boolean(e.target.closest?.("a, button, .key")));
    if (!raf) raf = requestAnimationFrame(follow);
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => ring.classList.remove("on"));
}

/* ---------- Confetti burst (form sent / easter egg) ---------- */
function launchConfetti() {
  if (prefersReducedMotion) return;
  const canvas = document.getElementById("confettiCanvas");
  const ctx = canvas.getContext("2d");
  canvas.width = innerWidth; canvas.height = innerHeight;
  const colors = ["#ff6b1a", "#ff8c32", "#f5f5f5"];
  const pieces = Array.from({ length: 130 }, () => ({
    x: canvas.width / 2, y: canvas.height / 3,
    vx: (Math.random() - 0.5) * 12, vy: Math.random() * -10 - 4,
    size: Math.random() * 6 + 4, color: colors[Math.floor(Math.random() * colors.length)], rot: Math.random() * 6,
  }));
  let frame = 0;
  (function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (frame++ > 110) return;
    pieces.forEach((p) => {
      p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.rot += 0.1;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx.restore();
    });
    requestAnimationFrame(tick);
  })();
}
