/* ============================================================
   COVERS — two-tone SVG artwork for code projects.
   Each cover illustrates what the project does; none of them are
   screenshots. Pick one per project with `cover` in data.js.
   ============================================================ */
const COVER_W = 640;
const COVER_H = 400;

const INK = { bg: "#141414", panel: "#1e1e1e", line: "#343434", dim: "#5a5a5a", soft: "#a0a0a0", white: "#f5f5f5", hot: "#ff6b1a", warm: "#ff8c32" };

/** Deterministic pseudo-random generator so covers look the same on every visit. */
function seeded(seed) {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
}

const range = (n) => Array.from({ length: n }, (_, i) => i);

const COVER_ART = {
  // ASL letter "L": hand contour picked out of a pixel grid, matched to a letter.
  sign() {
    const strokes = [
      ["M330 235V92", 46], ["M326 292L432 262", 44], ["M287 240V214", 44], ["M247 244V222", 42], ["M210 254V238", 38],
      ["M232 268H320", 96], ["M272 320V420", 92],
    ];
    const hand = (extra, color) => strokes.map(([d, w]) => `<path d="${d}" stroke="${color}" stroke-width="${w + extra}" stroke-linecap="round"/>`).join("");
    const grid = range(13).map((i) => `<path d="M${120 + i * 30} 40V360"/>`).join("") + range(11).map((i) => `<path d="M120 ${50 + i * 30}H480"/>`).join("");
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((l, i) => {
      const x = 536 + (i % 3) * 32, y = 62 + Math.floor(i / 3) * 36;
      return `<text x="${x}" y="${y}" fill="${l === "L" ? INK.hot : INK.dim}" font-size="${l === "L" ? 24 : 16}" font-weight="700" text-anchor="middle">${l}</text>`;
    }).join("");
    return `<g stroke="${INK.line}" opacity=".6">${grid}</g>
      <g fill="none">${hand(8, INK.hot)}${hand(0, "#1b1b1b")}</g>
      <g fill="none" stroke="${INK.white}" stroke-width="4"><path d="M150 88V56H182M462 56H494V88M494 326V358H462M182 358H150V326"/></g>
      ${letters}`;
  },

  // Camera viewfinder over a ploughed field, next to the drive pad.
  rover() {
    const rows = range(11).map((i) => `<path d="M210 196L${-170 + i * 76} 372"/>`).join("");
    const arrows = { 1: "M0 8V-8M-7 -1L0 -8L7 -1", 3: "M8 0H-8M-1 -7L-8 0L-1 7", 5: "M-8 0H8M1 -7L8 0L1 7", 7: "M0 -8V8M-7 1L0 8L7 1" };
    const pad = range(9).map((i) => {
      const x = 416 + (i % 3) * 66, y = 104 + Math.floor(i / 3) * 66, mid = i === 4;
      return `<rect x="${x}" y="${y}" width="56" height="56" rx="${mid ? 28 : 14}" fill="${mid ? INK.hot : "#262626"}" stroke="${mid ? INK.warm : INK.line}"/>` +
        (arrows[i] ? `<path transform="translate(${x + 28} ${y + 28})" d="${arrows[i]}" fill="none" stroke="${INK.warm}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : "") +
        (mid ? `<rect x="${x + 20}" y="${y + 20}" width="16" height="16" rx="3" fill="${INK.bg}"/>` : arrows[i] ? "" : `<circle cx="${x + 28}" cy="${y + 28}" r="3" fill="${INK.dim}"/>`);
    }).join("");
    return `<g transform="translate(320 200) scale(.88) translate(-320 -200)"><defs><clipPath id="cv-rover"><rect x="36" y="62" width="340" height="276" rx="18"/></clipPath></defs>
      <rect x="36" y="62" width="340" height="276" rx="18" fill="#101010" stroke="${INK.line}" stroke-width="2"/>
      <g clip-path="url(#cv-rover)">
        <circle cx="286" cy="164" r="34" fill="${INK.hot}"/><rect x="36" y="196" width="340" height="150" fill="#1a1a1a"/>
        <g stroke="${INK.dim}" stroke-width="3">${rows}<path d="M36 196H376"/></g>
      </g>
      <g fill="none" stroke="${INK.white}" stroke-width="4"><path d="M60 114V86H88M324 86H352V114M352 286V314H324M88 314H60V286"/></g>
      <circle cx="80" cy="106" r="7" fill="${INK.hot}"/>
      ${pad}</g>`;
  },

  // Four vital-sign channels with one abnormal window.
  signal() {
    const trace = (row) => {
      const mid = 86 + row * 76;
      let d = `M40 ${mid}`;
      for (let x = 44; x <= 600; x += 4) {
        const inside = x > 366 && x < 474;
        const base = Math.sin(x / (9 + row * 4)) * (9 - row) + Math.sin(x / 31 + row) * 6;
        const spike = inside && row < 3 ? Math.sin((x - 366) / 6.5) * (30 - row * 8) * Math.sin(((x - 366) / 108) * Math.PI) : 0;
        d += `L${x} ${(mid - base - spike).toFixed(1)}`;
      }
      return d;
    };
    return `<rect x="362" y="34" width="116" height="332" rx="14" fill="${INK.hot}" opacity=".13"/>
      <rect x="362" y="34" width="116" height="332" rx="14" fill="none" stroke="${INK.hot}" stroke-width="2" stroke-dasharray="6 6"/>
      <defs><clipPath id="cv-hot"><rect x="362" y="0" width="116" height="400"/></clipPath></defs>
      ${range(4).map((r) => `<path d="M40 ${86 + r * 76}H600" stroke="${INK.line}" stroke-dasharray="2 8"/><path d="${trace(r)}" fill="none" stroke="${INK.soft}" stroke-width="3"/><path d="${trace(r)}" fill="none" stroke="${INK.warm}" stroke-width="4" clip-path="url(#cv-hot)"/>`).join("")}`;
  },

  // Phone with a balance card and weekly spending bars.
  wallet() {
    const bars = [46, 74, 38, 96, 60, 84, 52];
    return `<rect x="206" y="26" width="228" height="420" rx="34" fill="#101010" stroke="${INK.line}" stroke-width="4"/>
      <rect x="290" y="42" width="60" height="8" rx="4" fill="${INK.line}"/>
      <g transform="rotate(-7 320 130)"><rect x="150" y="74" width="300" height="128" rx="22" fill="${INK.hot}"/>
        <circle cx="406" cy="116" r="20" fill="${INK.bg}" opacity=".85"/><circle cx="382" cy="116" r="20" fill="${INK.white}" opacity=".9"/>
        <rect x="176" y="104" width="86" height="12" rx="6" fill="${INK.bg}"/><rect x="176" y="150" width="140" height="22" rx="8" fill="${INK.bg}"/></g>
      ${bars.map((h, i) => `<rect x="${232 + i * 26}" y="${366 - h}" width="16" height="${h}" rx="6" fill="${i === 3 ? INK.warm : "#3a3a3a"}"/>`).join("")}
      <g fill="none" stroke="${INK.line}" stroke-width="2"><circle cx="90" cy="300" r="54"/><circle cx="556" cy="290" r="64"/></g>
      <path d="M90 246A54 54 0 0 1 141 317" fill="none" stroke="${INK.warm}" stroke-width="10" stroke-linecap="round"/>
      <path d="M556 226A64 64 0 1 1 495 270" fill="none" stroke="${INK.dim}" stroke-width="10" stroke-linecap="round"/>`;
  },

  // A digest where a few bytes no longer match the baseline.
  hash() {
    const rnd = seeded(285);
    const changed = new Set([28, 29, 41, 52]);
    return range(72).filter((i) => i !== 60 && i !== 61).map((i) => { // gap leaves room for the project number
      const x = 40 + (i % 12) * 47, y = 40 + Math.floor(i / 12) * 54, hot = changed.has(i);
      const byte = Math.floor(rnd() * 256).toString(16).padStart(2, "0").toUpperCase();
      return `<rect x="${x}" y="${y}" width="41" height="46" rx="9" fill="${hot ? INK.hot : INK.panel}" stroke="${hot ? INK.warm : "#2c2c2c"}"/><text x="${x + 20.5}" y="${y + 29}" font-size="15" font-weight="700" text-anchor="middle" fill="${hot ? INK.bg : INK.dim}">${byte}</text>`;
    }).join("");
  },

  // Dashboard page: ranked bars, a distribution and a ring.
  chart() {
    const bars = [236, 204, 178, 140, 108];
    const cols = [28, 52, 84, 116, 138, 110, 78, 46, 24];
    return `<g fill="#101010" stroke="${INK.line}" stroke-width="2"><rect x="36" y="40" width="330" height="320" rx="20"/><rect x="386" y="40" width="218" height="150" rx="20"/><rect x="386" y="210" width="218" height="150" rx="20"/></g>
      ${bars.map((w, i) => `<rect x="64" y="${76 + i * 54}" width="274" height="26" rx="8" fill="${INK.panel}"/><rect x="64" y="${76 + i * 54}" width="${w}" height="26" rx="8" fill="${i === 0 ? INK.hot : "#4a4a4a"}"/>`).join("")}
      ${cols.map((h, i) => `<rect x="${410 + i * 20}" y="${174 - h * 0.8}" width="13" height="${h * 0.8}" rx="4" fill="${i === 4 ? INK.warm : "#4a4a4a"}"/>`).join("")}
      <g fill="none" stroke-width="18" transform="translate(495 285)"><circle r="44" stroke="#3a3a3a"/><path d="M0 -44A44 44 0 0 1 38 22" stroke="${INK.hot}" stroke-linecap="round"/></g>`;
  },

  // Records table with unit tabs.
  table() {
    return `${range(6).map((i) => `<rect x="${40 + i * 94}" y="40" width="82" height="34" rx="10" fill="${i === 1 ? INK.hot : INK.panel}"/>`).join("")}
      <rect x="40" y="92" width="560" height="270" rx="18" fill="#101010" stroke="${INK.line}" stroke-width="2"/>
      ${range(6).map((r) => `<g fill="${r === 2 ? INK.warm : "#3c3c3c"}"><circle cx="72" cy="${124 + r * 42}" r="9"/><rect x="98" y="${118 + r * 42}" width="${120 + ((r * 37) % 50)}" height="12" rx="6"/><rect x="312" y="${118 + r * 42}" width="${70 + ((r * 29) % 40)}" height="12" rx="6" opacity=".7"/><rect x="486" y="${114 + r * 42}" width="80" height="20" rx="8" opacity=".55"/></g>${r ? `<path d="M56 ${103 + r * 42}H584" stroke="#242424"/>` : ""}`).join("")}`;
  },

  // Generic fallback: an editor window.
  code() {
    const rnd = seeded(77);
    return `<rect x="60" y="48" width="520" height="330" rx="22" fill="#101010" stroke="${INK.line}" stroke-width="2"/>
      <circle cx="92" cy="80" r="7" fill="${INK.hot}"/><circle cx="116" cy="80" r="7" fill="#3a3a3a"/><circle cx="140" cy="80" r="7" fill="#3a3a3a"/>
      ${range(8).map((r) => { const indent = [0, 1, 2, 2, 1, 1, 2, 0][r] * 34; const a = 50 + rnd() * 70, b = 80 + rnd() * 130; return `<rect x="${92 + indent}" y="${116 + r * 30}" width="${a}" height="12" rx="6" fill="${r % 3 === 1 ? INK.hot : "#4a4a4a"}"/><rect x="${104 + indent + a}" y="${116 + r * 30}" width="${b}" height="12" rx="6" fill="#2e2e2e"/>`; }).join("")}`;
  },
};

/** Return an inline decorative SVG cover; unknown names fall back to "code". */
function coverArt(name) {
  const draw = Object.hasOwn(COVER_ART, name) ? COVER_ART[name] : COVER_ART.code;
  return `<svg class="cover" viewBox="0 0 ${COVER_W} ${COVER_H}" preserveAspectRatio="xMidYMid slice" font-family="Orbitron, sans-serif" aria-hidden="true"><rect width="${COVER_W}" height="${COVER_H}" fill="${INK.bg}"/>${draw()}</svg>`;
}

/** Small feed-forward network used on the AI service card. */
function networkArt() {
  const layers = [4, 6, 6, 3];
  const at = (l, i) => [40 + l * 100, 130 + (i - (layers[l] - 1) / 2) * 38];
  const active = [1, 3, 2, 1];
  let edges = "", nodes = "", live = "";
  layers.forEach((n, l) => range(n).forEach((i) => {
    const [x, y] = at(l, i);
    if (l < layers.length - 1) range(layers[l + 1]).forEach((j) => {
      const [x2, y2] = at(l + 1, j);
      if (i === active[l] && j === active[l + 1]) live += `<path d="M${x} ${y}L${x2} ${y2}"/>`;
      else edges += `<path d="M${x} ${y}L${x2} ${y2}"/>`;
    });
    const node = `cx="${x}" cy="${y}" r="9"/>`;
    if (i === active[l]) live += `<circle ${node}`;
    else nodes += `<circle class="net-node" ${node}`;
  }));
  // The active path is its own SVG so it can pulse without repainting the rest
  return `<svg class="network-art" viewBox="0 0 380 260" aria-hidden="true"><g class="net-edges">${edges}</g>${nodes}</svg><svg class="network-art net-live" viewBox="0 0 380 260" aria-hidden="true">${live}</svg>`;
}
