/* ============================================================
   RENDER — turns the content in data.js (and the GitHub API)
   into markup. No event handling lives here.
   ============================================================ */

/** Escape text before it goes into innerHTML (GitHub data is external). */
function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/** Only allow http(s) links from external data. */
function safeUrl(value) {
  try {
    const url = new URL(value);
    return /^https?:$/.test(url.protocol) ? esc(url.href) : "";
  } catch {
    return "";
  }
}

const fill = (id, html) => { document.getElementById(id).innerHTML = html; };
const chips = (list) => `<ul class="chip-row">${list.map((t) => `<li class="chip">${esc(t)}</li>`).join("")}</ul>`;

/* ---------- About stats ---------- */
function renderStats() {
  fill("statsGrid", STATS.map((s, i) => `
    <div class="card stat-card reveal">
      <dt>${esc(s.label)}</dt>
      <dd data-count="${s.value}">${s.value}</dd>
    </div>`).join(""));
}

/* ---------- Hero role controls, spaced around the lens ---------- */
const roleAngle = (i) => -45 + (i * 360) / ROLES.length;

function renderRoles() {
  document.getElementById("heroCore").insertAdjacentHTML("beforeend", ROLES.map((role, i) => `
    <button type="button" class="core-role" data-role="${i}" style="--a:${roleAngle(i)}deg" aria-label="${esc(role)}" title="${esc(role)}" aria-pressed="${i === 0}">${icon(SERVICES[i]?.icon || "terminal")}</button>`).join(""));
}

/* ---------- Services ---------- */
function renderServices() {
  const posters = DESIGN_PROJECTS.filter((p) => p.format === "poster").slice(0, 3);
  const art = {
    network: networkArt,
    artwork: () => `<div class="poster-fan" aria-hidden="true">${posters.map((p) => `<img src="./${esc(p.img)}" alt="" loading="lazy" width="900" height="1125">`).join("")}</div>`,
  };
  fill("servicesGrid", SERVICES.map((s, i) => {
    const stack = s.stack.map((name) => SKILLS.find((k) => k.name === name)).filter(Boolean);
    return `
    <article class="card service-card reveal ${s.art ? "has-art" : ""}">
      <div class="service-body">
        <span class="icon-well">${icon(s.icon)}</span>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.desc)}</p>
        <ul class="stack-row">${stack.map((k) => `<li>${icon(k.icon)}<span>${esc(k.name)}</span></li>`).join("")}</ul>
        <a class="text-link" href="#projects" data-open-tab="${esc(s.tab)}">${s.tab === "design" ? "See design work" : "See code projects"} ${icon("arrow-right")}</a>
      </div>
      ${s.art && art[s.art] ? `<div class="service-art">${art[s.art]()}</div>` : ""}
    </article>`;
  }).join(""));
}

/* ---------- Skills: trays of physical keys ---------- */
function renderSkills() {
  const groups = [...new Set(SKILLS.map((s) => s.group))];
  fill("skillsGrid", groups.map((group) => {
    const items = SKILLS.filter((s) => s.group === group);
    return `
    <section class="tray reveal" data-size="${items.length > 4 ? "lg" : items.length > 2 ? "md" : "sm"}" aria-label="${esc(group)}">
      <h3 class="tray-title">${esc(group)}</h3>
      <ul class="keys" data-keys="${items.length}">
        ${items.map((s, i) => `
        <li class="key ${s.core ? "is-core" : ""} ${s.wide ? "is-wide" : ""}" style="--i:${i}">
          ${icon(s.icon)}
          <span class="key-name">${esc(s.name)}</span>
          <span class="meter" role="img" aria-label="Proficiency ${s.level} percent">${Array.from({ length: 10 }, (_, n) => `<i class="${n < Math.round(s.level / 10) ? "on" : ""}"></i>`).join("")}</span>
        </li>`).join("")}
      </ul>
    </section>`;
  }).join(""));
}

/* ---------- Code projects ---------- */
const CODE_SLOTS = 6;

/** Merge a live repo (may be null when offline) with its curated entry. */
function toProject(name, repo) {
  const meta = CODE_PROJECTS[name] || {};
  return {
    title: meta.title || name.replace(/[-_]+/g, " "),
    desc: meta.desc || repo?.description || "No description provided yet.",
    tags: meta.tags || [repo?.language, ...(repo?.topics || [])].filter(Boolean).slice(0, 3),
    cover: meta.cover || "code",
    url: repo?.html_url || `https://github.com/${GITHUB_USERNAME}/${name}`,
    demo: repo?.homepage || "",
    stars: repo?.stargazers_count,
    forks: repo?.forks_count,
  };
}

/** Pinned repos first, then the rest by stars and most recent push. */
function pickProjects(repos) {
  const pinned = Object.keys(CODE_PROJECTS).filter((n) => CODE_PROJECTS[n].pin).sort((a, b) => CODE_PROJECTS[a].pin - CODE_PROJECTS[b].pin);
  if (!repos) {
    const rest = Object.keys(CODE_PROJECTS).filter((n) => !CODE_PROJECTS[n].pin);
    return [...pinned, ...rest].slice(0, CODE_SLOTS).map((n) => toProject(n, null));
  }
  const own = repos.filter((r) => !r.fork && !HIDDEN_REPOS.includes(r.name));
  const live = pinned.map((n) => own.find((r) => r.name === n)).filter(Boolean);
  const rest = own.filter((r) => !live.includes(r))
    .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at) || b.stargazers_count - a.stargazers_count);
  return [...live, ...rest].slice(0, CODE_SLOTS).map((r) => toProject(r.name, r));
}

function renderCodeProjects(repos) {
  const grid = document.getElementById("codeProjectsGrid");
  const seen = Boolean(grid.querySelector(".in-view")); // don't replay entrances on refresh
  const card = (p, i) => {
    const url = safeUrl(p.url), demo = safeUrl(p.demo);
    return `
    <article class="card project-card reveal ${seen ? "in-view settled" : ""}">
      <div class="project-media">${coverArt(p.cover)}<span class="project-num">${String(i + 1).padStart(2, "0")}</span></div>
      <div class="project-body">
        <h3 class="project-title">${esc(p.title)}</h3>
        <p class="project-desc">${esc(p.desc)}</p>
        ${chips(p.tags)}
        <div class="project-foot">
          <a class="text-link" href="${url}" target="_blank" rel="noopener" aria-label="${esc(p.title)} on GitHub">${icon("github")} GitHub ${icon("arrow-up-right", "arrow")}</a>
          ${demo ? `<a class="text-link" href="${demo}" target="_blank" rel="noopener" aria-label="${esc(p.title)} live demo">Live Demo ${icon("arrow-up-right", "arrow")}</a>` : ""}
          ${p.stars === undefined ? "" : `<span class="project-stats"><span aria-label="${p.stars} stars">${icon("star")}${p.stars}</span><span aria-label="${p.forks} forks">${icon("git-fork")}${p.forks}</span></span>`}
        </div>
      </div>
    </article>`;
  };
  grid.innerHTML = pickProjects(repos).map(card).join("") + `
    <a class="card project-more reveal ${seen ? "in-view settled" : ""}" href="${esc(CONTACT.github)}" target="_blank" rel="noopener">
      <span class="icon-well">${icon("folder-git-2")}</span>
      <span class="project-more-title">More on GitHub</span>
      <span class="text-link">@${esc(GITHUB_USERNAME)} ${icon("arrow-up-right", "arrow")}</span>
    </a>`;
}

/* ---------- Design work ---------- */
function renderDesignProjects() {
  const order = [...DESIGN_PROJECTS].sort((a, b) => (a.format === "logo") - (b.format === "logo"));
  fill("designProjectsGrid", order.map((p, i) => `
    <button type="button" class="card design-card is-${esc(p.format)} reveal" data-design="${DESIGN_PROJECTS.indexOf(p)}">
      <span class="design-media"><img src="./${esc(p.img)}" alt="" loading="lazy"></span>
      <span class="design-body">
        <span class="project-title">${esc(p.title)}</span>
        <span class="design-tags">${p.tags.map(esc).join(" / ")}</span>
      </span>
      <span class="design-open">${icon("maximize-2")}</span>
    </button>`).join(""));
}

/* ---------- GitHub stats ---------- */
function renderGitHubStats(user, repos) {
  const stars = repos?.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const items = [
    ["Public Repos", user?.public_repos, "folder-git-2"],
    ["Followers", user?.followers, "users"],
    ["Total Stars", stars, "star"],
    ["Gists", user?.public_gists, "terminal"],
  ];
  const seen = Boolean(document.querySelector("#ghStatsGrid .in-view"));
  fill("ghStatsGrid", items.map(([label, value, ic], i) => `
    <div class="card gh-stat reveal ${seen ? "in-view settled" : ""}">
      <dt>${icon(ic)}${label}</dt><dd>${value ?? "–"}</dd>
    </div>`).join(""));
}

/* ---------- Timeline ---------- */
function renderTimeline() {
  fill("timeline", TIMELINE.map((t) => {
    const work = t.type === "work";
    return `
    <li class="tl-item">
      <span class="tl-year reveal">${esc(t.year)}</span>
      <span class="tl-node reveal" aria-hidden="true">${icon(work ? "briefcase" : "graduation-cap")}</span>
      <article class="card tl-card reveal ${work ? "" : "is-education"}">
        <span class="chip">${work ? "Experience" : "Education"}</span>
        <h3>${esc(t.title)}</h3>
        <p class="tl-org">${esc(t.org)}</p>
        <p>${esc(t.desc)}</p>
      </article>
    </li>`;
  }).join(""));
}

/* ---------- Certificates ---------- */
function renderCertificates() {
  fill("certGrid", CERTIFICATES.map((c, i) => `
    <button type="button" class="card cert-card reveal" data-cert="${i}">
      <span class="cert-seal">${icon(c.icon || "award")}</span>
      <span class="cert-date">${esc(c.date)}</span>
      <span class="cert-title">${esc(c.title)}</span>
      <span class="cert-issuer">${esc(c.issuer)}</span>
      <span class="cert-open">View ${icon("arrow-right")}</span>
    </button>`).join(""));
}

/* ---------- GitHub API (cached for 10 minutes per tab) ---------- */
async function loadGitHub() {
  const KEY = "hk-github", MAX_AGE = 10 * 60 * 1000;
  try {
    const hit = JSON.parse(sessionStorage.getItem(KEY));
    if (hit && Date.now() - hit.at < MAX_AGE) return hit;
  } catch { /* storage unavailable or corrupt: fetch instead */ }

  const get = async (path) => {
    const res = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}${path}`);
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    return res.json();
  };
  const [user, repos] = await Promise.all([get(""), get("/repos?sort=updated&per_page=100")]);
  const data = { at: Date.now(), user, repos };
  try { sessionStorage.setItem(KEY, JSON.stringify(data)); } catch { /* ignore */ }
  return data;
}

async function initGitHub() {
  renderCodeProjects(null);
  renderGitHubStats(null, null);
  const graph = document.getElementById("ghContribGraph");
  graph.onerror = () => {
    graph.parentElement.innerHTML = `<p class="gh-graph-error">The contribution graph isn't available right now. <a class="text-link" href="${esc(CONTACT.github)}" target="_blank" rel="noopener">See it on GitHub ${icon("arrow-up-right", "arrow")}</a></p>`;
  };
  graph.src = `https://ghchart.rshah.org/ff6b1a/${GITHUB_USERNAME}`;
  try {
    const { user, repos } = await loadGitHub();
    renderCodeProjects(repos);
    renderGitHubStats(user, repos);
    observeReveals();
  } catch {
    // Offline or rate-limited: the curated projects above stay in place.
  }
}
