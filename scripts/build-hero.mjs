import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const checkOnly = process.argv.includes("--check");

const PALETTES = {
  dark: {
    bg: ["#0E0E12", "#141419", "#1B171A"],
    border: "#35323A",
    grid: "#FFFFFF",
    gridOpacity: ".04",
    glowA: "#38BDF8",
    glowAOpacity: ".2",
    glowB: "#D9481C",
    glowBOpacity: ".38",
    shadow: "#D9481C",
    shadowOpacity: ".5",
    kickerUser: "#EFCC78",
    kickerPunct: "#A1A1AA",
    kickerCmd: "#FAFAFA",
    cursor: "#FE6F81",
    wordA: "#FFFFFF",
    wordB: "#FFE1CC",
    heading: "#F7F3EE",
    headingDotA: "#FE6F81",
    headingDotB: "#8FE3FF",
    tagline: "#A8A5B0",
    rule: "#FFFFFF",
    orbitOutline: "#FFFFFF",
    orbitOutlineOpacity: ".09",
    dotted: "#8FE3FF",
    dottedOpacity: ".65",
    orbit: "#FE6F81",
    orbitDotA: "#EFCC78",
    orbitDotB: "#8FE3FF",
    orbitStroke: "#141419",
    avatarBacking: "#141419",
    avatarRing: "#FAFAFA",
    badgeFill: "#FE6F81",
    badgeText: "#1B0F12",
    badgeShadow: "#D9481C",
    badgeStroke: "#1B171A",
    starA: "#FAFAFA",
    starB: "#EFCC78",
    starC: "#8FE3FF",
    starDot: "#FAFAFA",
    miniBadge: "#FE6F81",
    miniSpark: "#FFF7EC",
    miniStroke: "#141419",
  },
  light: {
    bg: ["#FFFDF9", "#FFF7EE", "#F7EDE3"],
    border: "#E8DCD0",
    grid: "#1C1917",
    gridOpacity: ".05",
    glowA: "#38BDF8",
    glowAOpacity: ".16",
    glowB: "#FE6F81",
    glowBOpacity: ".22",
    shadow: "#D9481C",
    shadowOpacity: ".26",
    kickerUser: "#9A3412",
    kickerPunct: "#78716C",
    kickerCmd: "#1C1917",
    cursor: "#D9481C",
    wordA: "#1C1917",
    wordB: "#9A3412",
    heading: "#1C1917",
    headingDotA: "#D9481C",
    headingDotB: "#0284C7",
    tagline: "#6B625C",
    rule: "#1C1917",
    orbitOutline: "#1C1917",
    orbitOutlineOpacity: ".12",
    dotted: "#78716C",
    dottedOpacity: ".55",
    orbit: "#FE6F81",
    orbitDotA: "#D97706",
    orbitDotB: "#0284C7",
    orbitStroke: "#FFF7EE",
    avatarBacking: "#FFFDF9",
    avatarRing: "#1C1917",
    badgeFill: "#FE6F81",
    badgeText: "#2A0E16",
    badgeShadow: "#1C1917",
    badgeStroke: "#FFFDF9",
    starA: "#D9481C",
    starB: "#D97706",
    starC: "#0284C7",
    starDot: "#78716C",
    miniBadge: "#FE6F81",
    miniSpark: "#FFF7EC",
    miniStroke: "#FFF7EE",
  },
};

const STAR_DOTS = [
  [760, 50, 2, 0.55],
  [1168, 96, 2.2, 0.5],
  [806, 286, 2, 0.45],
  [1132, 290, 2.4, 0.55],
  [706, 214, 1.6, 0.4],
  [1180, 208, 1.5, 0.4],
  [848, 36, 1.6, 0.45],
];

const SPARKLES = [
  { x: 776, y: 104, size: 7, fill: "starA", opacity: 0.8, duration: 2.6, delay: 0.3 },
  { x: 1136, y: 54, size: 6, fill: "starB", opacity: 0.9, duration: 3.2, delay: 1.4 },
  { x: 1108, y: 284, size: 5, fill: "starC", opacity: 0.75, duration: 2.8, delay: 0.8 },
];

function sparkle({ x, y, size, fill, opacity, duration, delay }, palette) {
  const scale = (size / 10).toFixed(2);
  return [
    `<g transform="translate(${x} ${y}) scale(${scale})">`,
    `  <path d="M0 -10 C1.2 -3.2 3.2 -1.2 10 0 C3.2 1.2 1.2 3.2 0 10 C-1.2 3.2 -3.2 1.2 -10 0 C-3.2 -1.2 -1.2 -3.2 0 -10Z" fill="${palette[fill]}">`,
    `    <animate attributeName="opacity" values="${opacity};${(opacity * 0.3).toFixed(2)};${opacity}" dur="${duration}s" begin="${delay}s" repeatCount="indefinite"/>`,
    "  </path>",
    "</g>",
  ].join("\n      ");
}

function renderHero(palette, avatarBase64) {
  const title = "MasstarVT — Content creator, VTuber, developer";
  const desc =
    "A charcoal banner with ember and ice accents, a terminal prompt, the MASSTAR wordmark, a coral VT badge, the tagline “Content creator · VTuber · Developer,” and the MasstarVT avatar inside an animated orbit.";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="320" viewBox="0 0 1200 320" role="img" aria-labelledby="hero-title hero-desc">
  <title id="hero-title">${title}</title>
  <desc id="hero-desc">${desc}</desc>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${palette.bg[0]}"/>
      <stop offset=".55" stop-color="${palette.bg[1]}"/>
      <stop offset="1" stop-color="${palette.bg[2]}"/>
    </linearGradient>
    <linearGradient id="word" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${palette.wordA}"/>
      <stop offset="1" stop-color="${palette.wordB}"/>
    </linearGradient>
    <linearGradient id="rule" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${palette.rule}" stop-opacity=".38"/>
      <stop offset="1" stop-color="${palette.rule}" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="glowA" cx="14%" cy="6%" r="62%">
      <stop offset="0" stop-color="${palette.glowA}" stop-opacity="${palette.glowAOpacity}"/>
      <stop offset="1" stop-color="${palette.glowA}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowB" cx="86%" cy="96%" r="52%">
      <stop offset="0" stop-color="${palette.glowB}" stop-opacity="${palette.glowBOpacity}"/>
      <stop offset="1" stop-color="${palette.glowB}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse">
      <path d="M36 0H0V36" fill="none" stroke="${palette.grid}" stroke-opacity="${palette.gridOpacity}" stroke-width="1"/>
    </pattern>
    <clipPath id="avatarClip">
      <circle cx="1002" cy="160" r="110"/>
    </clipPath>
    <filter id="blur" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="24"/>
    </filter>
  </defs>

  <rect x="1" y="1" width="1198" height="318" rx="26" fill="url(#bg)"/>
  <rect x="1" y="1" width="1198" height="318" rx="26" fill="url(#grid)"/>
  <rect x="1" y="1" width="1198" height="318" rx="26" fill="url(#glowA)"/>
  <rect x="1" y="1" width="1198" height="318" rx="26" fill="url(#glowB)"/>

  <g fill="${palette.starDot}">
${STAR_DOTS.map(([x, y, r, opacity]) => `    <circle cx="${x}" cy="${y}" r="${r}" opacity="${opacity}"><animate attributeName="opacity" values="${opacity};${(opacity * 0.35).toFixed(2)};${opacity}" dur="4s" begin="${(x % 7) * 0.4}s" repeatCount="indefinite"/></circle>`).join("\n")}
  </g>
  <g>
      ${SPARKLES.map((sparkleSpec) => sparkle(sparkleSpec, palette)).join("\n      ")}
  </g>

  <g>
    <text x="64" y="68" font-family="'JetBrains Mono', 'Cascadia Code', Consolas, 'Courier New', monospace" font-size="15.5" letter-spacing=".3"><tspan fill="${palette.kickerUser}">masstar@github</tspan><tspan fill="${palette.kickerPunct}">:~$</tspan><tspan fill="${palette.kickerCmd}" dx="9">whoami</tspan><tspan fill="${palette.cursor}" dx="2">_<animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;.45;.5;.95;1" dur="1.1s" repeatCount="indefinite"/></tspan></text>
    <text x="59" y="184" font-family="'Arial Black', 'Segoe UI Black', 'Helvetica Neue', Arial, sans-serif" font-size="112" font-weight="900" letter-spacing="1.5" fill="url(#word)">MASSTAR</text>
    <g transform="translate(696 101) rotate(-5)">
      <rect x="6" y="6" width="76" height="50" rx="13" fill="${palette.badgeShadow}"/>
      <rect x="0" y="0" width="76" height="50" rx="13" fill="${palette.badgeFill}" stroke="${palette.badgeStroke}" stroke-width="3"/>
      <text x="39" y="36" text-anchor="middle" font-family="'Arial Black', 'Segoe UI Black', 'Helvetica Neue', Arial, sans-serif" font-size="33" font-weight="900" letter-spacing=".5" fill="${palette.badgeText}">VT</text>
    </g>
    <text x="64" y="233" font-family="'Segoe UI', 'Helvetica Neue', Arial, sans-serif" font-size="23.5" font-weight="600" fill="${palette.heading}">Content creator <tspan fill="${palette.headingDotA}">·</tspan> VTuber <tspan fill="${palette.headingDotB}">·</tspan> Developer</text>
    <text x="64" y="272" font-family="'Segoe UI', 'Helvetica Neue', Arial, sans-serif" font-size="14.5" font-weight="500" letter-spacing=".25" fill="${palette.tagline}">Building tools for streams, pixels, and the people behind them.</text>
    <rect x="64" y="295" width="740" height="1" fill="url(#rule)"/>
  </g>

  <g>
    <circle cx="1002" cy="164" r="126" fill="${palette.shadow}" opacity="${palette.shadowOpacity}" filter="url(#blur)"/>
    <circle cx="1002" cy="160" r="147" fill="none" stroke="${palette.orbitOutline}" stroke-opacity="${palette.orbitOutlineOpacity}" stroke-width="1.5"/>
    <circle cx="1002" cy="160" r="140" fill="none" stroke="${palette.dotted}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="1 13" opacity="${palette.dottedOpacity}">
      <animateTransform attributeName="transform" type="rotate" from="0 1002 160" to="360 1002 160" dur="40s" repeatCount="indefinite"/>
    </circle>
    <g>
      <animateTransform attributeName="transform" type="rotate" from="0 1002 160" to="360 1002 160" dur="26s" repeatCount="indefinite"/>
      <circle cx="1002" cy="160" r="147" fill="none" stroke="${palette.orbit}" stroke-width="5" stroke-linecap="round" stroke-dasharray="118 806"/>
      <circle cx="1002" cy="160" r="147" fill="none" stroke="${palette.orbitDotA}" stroke-width="5" stroke-linecap="round" stroke-dasharray="22 902" stroke-dashoffset="-142"/>
    </g>
    <circle cx="864" cy="110" r="5.5" fill="${palette.orbitDotA}" stroke="${palette.orbitStroke}" stroke-width="2.5"/>
    <circle cx="1132" cy="222" r="4.5" fill="${palette.orbitDotB}" stroke="${palette.orbitStroke}" stroke-width="2.5"/>
    <circle cx="1002" cy="160" r="116" fill="${palette.avatarBacking}" stroke="${palette.avatarRing}" stroke-width="3.5"/>
    <image x="892" y="50" width="220" height="220" href="data:image/jpeg;base64,${avatarBase64}" clip-path="url(#avatarClip)" preserveAspectRatio="xMidYMid slice"/>
    <circle cx="906" cy="248" r="24" fill="${palette.miniBadge}" stroke="${palette.miniStroke}" stroke-width="4"/>
    <path d="M0 -11 C1.4 -3.6 3.6 -1.4 11 0 C3.6 1.4 1.4 3.6 0 11 C-1.4 3.6 -3.6 1.4 -11 0 C-3.6 -1.4 -1.4 -3.6 0 -11Z" transform="translate(906 248)" fill="${palette.miniSpark}"/>
  </g>

  <rect x="1" y="1" width="1198" height="318" rx="26" fill="none" stroke="${palette.border}" stroke-width="2"/>
</svg>`.replace(/\n$/, "");
}

const avatarBase64 = readFileSync(join(root, "assets", "avatar.jpg")).toString("base64");
const stale = [];

for (const [theme, palette] of Object.entries(PALETTES)) {
  const target = join(root, "assets", `hero-${theme}.svg`);
  const svg = renderHero(palette, avatarBase64);

  if (checkOnly) {
    if (!existsSync(target) || readFileSync(target, "utf8") !== svg) stale.push(`assets/hero-${theme}.svg`);
  } else {
    writeFileSync(target, svg);
    console.log(`wrote assets/hero-${theme}.svg (${Buffer.byteLength(svg).toLocaleString()} bytes)`);
  }
}

if (checkOnly && stale.length > 0) {
  console.error(`Hero assets are out of date: ${stale.join(", ")}. Run "npm run build:hero".`);
  process.exit(1);
}

if (checkOnly) console.log("hero assets are up to date");
