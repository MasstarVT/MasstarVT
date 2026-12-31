import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const readmePath = join(root, "README.md");
const login = process.env.PROFILE_LOGIN || "MasstarVT";
const token = process.env.GITHUB_TOKEN;

if (!token) {
  console.error("GITHUB_TOKEN is missing. Locally, run: $env:GITHUB_TOKEN = gh auth token; npm run update:stats");
  process.exit(1);
}

const PROFILE_QUERY = `
  query ProfileStats($login: String!, $cursor: String) {
    user(login: $login) {
      createdAt
      contributionsCollection {
        contributionCalendar {
          totalContributions
        }
      }
      repositories(
        first: 100
        after: $cursor
        ownerAffiliations: OWNER
        privacy: PUBLIC
        isFork: false
      ) {
        totalCount
        nodes {
          stargazerCount
        }
        pageInfo {
          hasNextPage
          endCursor
        }
      }
    }
  }
`;

async function graphql(query, variables) {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "MasstarVT-profile-stats",
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error(`GitHub GraphQL returned ${response.status}: ${await response.text()}`);
  }

  const payload = await response.json();
  if (payload.errors?.length) {
    throw new Error(payload.errors.map((error) => error.message).join("; "));
  }

  return payload.data;
}

async function fetchStats() {
  let cursor = null;
  let repositories = null;
  let stars = 0;
  let user = null;

  do {
    const data = await graphql(PROFILE_QUERY, { login, cursor });
    user = data.user;
    repositories = data.user.repositories;
    stars += repositories.nodes.reduce((sum, repo) => sum + repo.stargazerCount, 0);
    cursor = repositories.pageInfo.hasNextPage ? repositories.pageInfo.endCursor : null;
  } while (cursor);

  return {
    createdAt: user.createdAt,
    projects: repositories.totalCount,
    stars,
    contributions: user.contributionsCollection.contributionCalendar.totalContributions,
  };
}

function formatSentence({ createdAt, projects, stars, contributions }) {
  const joined = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(createdAt));
  const number = new Intl.NumberFormat("en-US");

  const projectLabel = projects === 1 ? "project" : "projects";
  const starLabel = stars === 1 ? "star" : "stars";
  const contributionLabel = contributions === 1 ? "contribution" : "contributions";

  return `I joined GitHub in **${joined}** and have since built **${number.format(projects)}** public ${projectLabel}, earned **${number.format(stars)}** ${starLabel}, and made **${number.format(contributions)}** ${contributionLabel} this year.`;
}

const readme = readFileSync(readmePath, "utf8");
const statsPattern = /(<!-- STATS:START -->\r?\n)([\s\S]*?)(\r?\n<!-- STATS:END -->)/;

if (!statsPattern.test(readme)) {
  console.error("README.md is missing the STATS:START / STATS:END markers.");
  process.exit(1);
}

const sentence = formatSentence(await fetchStats());
const updated = readme.replace(statsPattern, (_, start, _previous, end) => `${start}${sentence}${end}`);

if (updated === readme) {
  console.log("README stats are already current.");
} else {
  writeFileSync(readmePath, updated);
  console.log(`Updated README stats: ${sentence}`);
}
