/* ============================================================
   UI — navigation, theme, tabs, dialogs, palette, contact form.
   ============================================================ */

/* ---------- Navbar: compact on scroll, scroll-spy, sliding indicator ---------- */
function initNavbar() {
  const navbar = document.getElementById("navbar");
  const menu = document.getElementById("navLinks");
  const indicator = document.getElementById("navIndicator");
  const hamburger = document.getElementById("hamburger");
  const progress = document.getElementById("scrollProgress");
  const backToTop = document.getElementById("backToTop");
  const timeline = document.getElementById("timeline");
  const links = [...menu.querySelectorAll(".nav-link")];
  const sections = links.map((l) => document.getElementById(l.dataset.section));

  function moveIndicator() {
    const active = links.find((l) => l.classList.contains("active"));
    if (!active?.offsetWidth) { indicator.style.opacity = 0; return; }
    const item = active.parentElement;
    Object.assign(indicator.style, { opacity: 1, width: `${item.offsetWidth}px`, height: `${item.offsetHeight}px`, transform: `translate(${item.offsetLeft}px, ${item.offsetTop}px)` });
  }

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    navbar.classList.toggle("is-compact", y > 40);
    backToTop.classList.toggle("show", y > 600);
    progress.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;

    const line = innerHeight * 0.35;
    let current = sections[0];
    sections.forEach((s) => { if (s.getBoundingClientRect().top <= line) current = s; });
    if (max > 0 && y >= max - 4) current = sections.at(-1);
    let changed = false;
    links.forEach((l) => {
      const on = l.dataset.section === current.id;
      if (on !== l.classList.contains("active")) changed = true;
      l.classList.toggle("active", on);
      if (on) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current");
    });
    if (changed) moveIndicator();

    const box = timeline.getBoundingClientRect();
    timeline.style.setProperty("--progress", Math.min(1, Math.max(0, (innerHeight * 0.6 - box.top) / box.height)).toFixed(3));
  }

  function setMenu(open) {
    menu.classList.toggle("open", open);
    hamburger.classList.toggle("open", open);
    hamburger.setAttribute("aria-expanded", String(open));
    if (open) moveIndicator();
  }
  hamburger.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  links.forEach((l) => l.addEventListener("click", () => setMenu(false)));
  document.addEventListener("click", (e) => { if (!navbar.contains(e.target)) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); hamburger.focus(); }
  });

  window.addEventListener("scroll", perFrame(onScroll), { passive: true });
  window.addEventListener("resize", perFrame(() => { onScroll(); moveIndicator(); }));
  document.fonts.ready.then(moveIndicator);
  onScroll();
  moveIndicator();

  backToTop.addEventListener("click", () => window.scrollTo({ top: 0 }));
}

/* ---------- Theme toggle (persists in localStorage) ---------- */
function initTheme() {
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const sync = () => { meta.content = root.dataset.theme === "light" ? "#e9e9e9" : "#101010"; };
  sync();
  document.getElementById("themeToggle").addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try { localStorage.setItem("hk-theme", next); } catch { /* storage blocked */ }
    sync();
  });
}

/* ---------- Project tabs ---------- */
function openTab(name, focus = false) {
  document.querySelectorAll(".tab").forEach((tab) => {
    const on = tab.dataset.tab === name;
    tab.classList.toggle("active", on);
    tab.setAttribute("aria-selected", String(on));
    tab.tabIndex = on ? 0 : -1;
    document.getElementById(`panel-${tab.dataset.tab}`).hidden = !on;
    if (on && focus) tab.focus();
  });
}

function initTabs() {
  const tabs = [...document.querySelectorAll(".tab")];
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => openTab(tab.dataset.tab));
    tab.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      openTab(tabs[(i + step + tabs.length) % tabs.length].dataset.tab, true);
    });
  });
  document.addEventListener("click", (e) => {
    const link = e.target.closest("[data-open-tab]");
    if (link) openTab(link.dataset.openTab);
  });
}

/* ---------- Dialogs: native <dialog> handles focus and Escape ---------- */
function closeOnBackdrop(dialog) {
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
}

function initPreview() {
  const modal = document.getElementById("previewModal");
  const body = document.getElementById("previewBody");
  const show = (html) => { body.innerHTML = html; modal.showModal(); };

  document.getElementById("previewClose").addEventListener("click", () => modal.close());
  closeOnBackdrop(modal);

  document.addEventListener("click", (e) => {
    const cert = e.target.closest("[data-cert]"), design = e.target.closest("[data-design]");
    if (cert) {
      const c = CERTIFICATES[+cert.dataset.cert];
      show(`${c.img ? `<img class="modal-img" src="${esc(c.img)}" alt="${esc(c.title)} certificate">` : `<span class="cert-seal">${icon(c.icon || "award")}</span>`}
        <h3 id="previewTitle">${esc(c.title)}</h3><p>${esc(c.issuer)} · ${esc(c.date)}</p>`);
    } else if (design) {
      const p = DESIGN_PROJECTS[+design.dataset.design];
      show(`<img class="modal-img" src="./${esc(p.img)}" alt="${esc(p.title)}">
        <h3 id="previewTitle">${esc(p.title)}</h3><p>${esc(p.desc)}</p>${chips(p.tags)}`);
    }
  });
}

/* ---------- Copy email ---------- */
async function copyEmail() {
  const flag = document.getElementById("copyFlag");
  try {
    await navigator.clipboard.writeText(CONTACT.email);
    flag.textContent = "Copied!";
    flag.classList.add("show");
    setTimeout(() => { flag.textContent = "Copy"; flag.classList.remove("show"); }, 1800);
  } catch {
    window.location.href = `mailto:${CONTACT.email}`;
  }
}

/* ---------- Command palette (Ctrl/Cmd + K) ---------- */
function initPalette() {
  const dialog = document.getElementById("palette");
  const input = document.getElementById("paletteInput");
  const list = document.getElementById("paletteResults");
  const goTo = (id) => document.getElementById(id).scrollIntoView();
  const open = (url) => window.open(url, "_blank", "noopener");

  const commands = [
    ...[["Home", "home"], ["About", "about"], ["What I Do", "services"], ["Skills", "skills"], ["Projects", "projects"], ["GitHub Stats", "githubStats"], ["Experience", "experience"], ["Certificates", "certificates"], ["Contact", "contact"]]
      .map(([label, id]) => ({ label: `Go to ${label}`, action: () => goTo(id) })),
    { label: "Show design work", action: () => { openTab("design"); goTo("projects"); } },
    { label: "Toggle theme", action: () => document.getElementById("themeToggle").click() },
    { label: "Open GitHub profile", action: () => open(CONTACT.github) },
    { label: "Open LinkedIn profile", action: () => open(CONTACT.linkedin) },
    { label: "Copy email address", action: copyEmail },
    ...(CONTACT.resume ? [{ label: "Open resume", action: () => open(CONTACT.resume) }] : []),
    { label: "✨ You found the easter egg", action: launchConfetti },
  ];
  let shown = commands, active = 0;

  function mark(i) {
    active = i;
    [...list.children].forEach((li, n) => li.setAttribute("aria-selected", String(n === i)));
    const li = list.querySelector('[aria-selected="true"]');
    li?.scrollIntoView({ block: "nearest", behavior: "instant" });
    if (li) input.setAttribute("aria-activedescendant", li.id); else input.removeAttribute("aria-activedescendant");
  }
  function render() {
    const q = input.value.trim().toLowerCase();
    shown = commands.filter((c) => c.label.toLowerCase().includes(q));
    list.innerHTML = shown.length ? shown.map((c, i) => `<li id="cmd-${i}" role="option">${c.label}</li>`).join("") : `<li class="palette-empty">No matching commands</li>`;
    mark(shown.length ? 0 : -1);
  }
  function run(i) {
    if (!shown[i]) return;
    dialog.close();
    shown[i].action();
  }
  function show() {
    if (dialog.open) return;
    document.getElementById("previewModal").close();
    input.value = "";
    render();
    dialog.showModal();
    input.focus();
  }

  document.getElementById("paletteBtn").addEventListener("click", show);
  closeOnBackdrop(dialog);
  input.addEventListener("input", render);
  list.addEventListener("click", (e) => { const li = e.target.closest("[role=option]"); if (li) run([...list.children].indexOf(li)); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); mark(Math.min(active + 1, shown.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); mark(Math.max(active - 1, 0)); }
    if (e.key === "Enter") { e.preventDefault(); run(active); }
  });
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); show(); }
  });
}

/* ---------- Contact form: Formspree, or the visitor's email app until it's set up ---------- */
function initContactForm() {
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");
  const button = document.getElementById("submitBtn");
  const label = document.getElementById("submitLabel");
  const hasEndpoint = Boolean(CONTACT.formEndpoint) && !CONTACT.formEndpoint.includes("YOUR_FORM_ID");

  const rules = [
    ["fName", (v) => v.length >= 2, "Please enter your name."],
    ["fEmail", (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Please enter a valid email."],
    ["fMsg", (v) => v.length >= 10, "Message should be at least 10 characters."],
  ];
  function check([id, ok, message]) {
    const field = document.getElementById(id);
    const valid = ok(field.value.trim());
    field.setAttribute("aria-invalid", String(!valid));
    document.getElementById(`${id}Error`).textContent = valid ? "" : message;
    return valid;
  }
  function say(message, kind = "") { status.textContent = message; status.dataset.kind = kind; }

  // Once a field has been flagged, re-check it as the visitor types.
  rules.forEach((rule) => {
    const field = document.getElementById(rule[0]);
    field.addEventListener("input", () => { if (field.getAttribute("aria-invalid") === "true") check(rule); });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    say("");
    const failed = rules.filter((r) => !check(r));
    if (failed.length) return document.getElementById(failed[0][0]).focus();

    if (!hasEndpoint) {
      const name = form.elements.name.value.trim(), email = form.elements.email.value.trim(), message = form.elements.message.value.trim();
      window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(`Portfolio message from ${name}`)}&body=${encodeURIComponent(`${message}\n\n${name}\n${email}`)}`;
      return say(`Opening your email app with this message. If nothing happens, write to ${CONTACT.email}.`);
    }

    label.textContent = "Sending…";
    button.disabled = true;
    try {
      const res = await fetch(CONTACT.formEndpoint, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) });
      if (!res.ok) throw new Error("Form submission failed");
      form.reset();
      say("Message sent. I'll get back to you soon.", "success");
      launchConfetti();
    } catch {
      say(`Couldn't send right now. Please email ${CONTACT.email} instead.`, "error");
    } finally {
      label.textContent = "Send Message";
      button.disabled = false;
    }
  });
}

/* ---------- Resume button: appears once CONTACT.resume is set ---------- */
function initResume() {
  if (!CONTACT.resume) return;
  const btn = document.getElementById("resumeBtn");
  btn.href = CONTACT.resume;
  btn.hidden = false;
}
