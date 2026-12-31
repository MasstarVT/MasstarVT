import { existsSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];

function check(condition, message) {
  if (!condition) errors.push(message);
}

const readme = readFileSync(join(root, "README.md"), "utf8");

const statsStarts = readme.split("<!-- STATS:START -->").length - 1;
const statsEnds = readme.split("<!-- STATS:END -->").length - 1;
check(statsStarts === 1, "README.md must contain exactly one STATS:START marker.");
check(statsEnds === 1, "README.md must contain exactly one STATS:END marker.");

const statsBlock = readme.match(/<!-- STATS:START -->\r?\n([\s\S]*?)\r?\n<!-- STATS:END -->/);
check(Boolean(statsBlock && statsBlock[1].trim()), "The stats block in README.md is empty.");
check(!/\{\{|\bTODO\b/.test(readme), "README.md still contains a template placeholder or TODO.");

const localReferences = new Set();
for (const match of readme.matchAll(/\b(?:src|href|srcset)="([^"]+)"/g)) {
  localReferences.add(match[1].trim());
}
for (const match of readme.matchAll(/\]\(([^)\s]+)\)/g)) {
  localReferences.add(match[1].trim());
}

for (const reference of localReferences) {
  if (/^(https?:|mailto:|tel:|#|data:)/i.test(reference)) continue;

  const relativePath = reference.split(/[?#]/)[0];
  const target = normalize(join(root, relativePath));
  check(target.startsWith(root), `Local reference escapes the repository: ${reference}`);
  check(existsSync(target), `Local reference does not exist: ${reference}`);
}

for (const theme of ["dark", "light"]) {
  const relativePath = `assets/hero-${theme}.svg`;
  const target = join(root, relativePath);
  check(existsSync(target), `${relativePath} is missing. Run "npm run build:hero".`);
  if (!existsSync(target)) continue;

  const svg = readFileSync(target, "utf8");
  check(svg.startsWith("<svg"), `${relativePath} must start with an <svg> tag.`);
  check(svg.trimEnd().endsWith("</svg>"), `${relativePath} must end with </svg>.`);
  check(svg.includes("<title"), `${relativePath} needs a <title> for screen readers.`);
  check(svg.includes("data:image/jpeg;base64,"), `${relativePath} must embed the avatar instead of linking it.`);
  check(!/<script\b/i.test(svg), `${relativePath} must not contain scripts.`);
  check(!/\b(?:href|xlink:href)="https?:/i.test(svg), `${relativePath} must not load remote resources.`);
}

check(existsSync(join(root, "assets", "avatar.jpg")), "assets/avatar.jpg is missing.");

if (errors.length > 0) {
  console.error("Profile check failed:");
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log("profile check passed");
