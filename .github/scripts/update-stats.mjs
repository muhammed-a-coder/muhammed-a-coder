// Rewrites the four numbers between <!-- STATS:START --> and <!-- STATS:END -->
// in README.md. Runs daily from .github/workflows/update-stats.yml with the
// workflow's built-in GITHUB_TOKEN, so no personal token is stored anywhere.
//
// Primary source: one GraphQL call (contributionsCollection + public repos).
// If GraphQL is not available to the token, it falls back to the public REST
// API for repos and stars, the public commit search for commits, and the
// public contributions page for contributions.

import { readFileSync, writeFileSync } from 'node:fs';

const LOGIN = process.env.GH_LOGIN ?? 'muhammed-a-coder';
const TOKEN = process.env.GITHUB_TOKEN ?? '';
const README = 'README.md';
const START = '<!-- STATS:START -->';
const END = '<!-- STATS:END -->';

const headers = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'profile-stats-updater',
};
// The workflow always supplies GITHUB_TOKEN. Leaving the header off when there
// is no token keeps the script runnable by hand against the public endpoints.
if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;

async function rest(path) {
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) throw new Error(`REST ${path} -> ${res.status} ${await res.text()}`);
  return res.json();
}

async function graphql(query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
  });
  const body = await res.json();
  if (!res.ok || body.errors) {
    throw new Error(`GraphQL -> ${res.status} ${JSON.stringify(body.errors ?? body)}`);
  }
  return body.data;
}

async function fromGraphQL() {
  const data = await graphql(
    `query ($login: String!) {
       user(login: $login) {
         contributionsCollection {
           totalContributions
           totalCommitContributions
         }
         repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
           totalCount
           nodes { stargazerCount }
         }
       }
     }`,
    { login: LOGIN },
  );
  const user = data.user;
  if (!user) throw new Error('GraphQL returned no user');
  return {
    commits: user.contributionsCollection.totalCommitContributions,
    contributions: user.contributionsCollection.totalContributions,
    repos: user.repositories.totalCount,
    stars: user.repositories.nodes.reduce((sum, n) => sum + n.stargazerCount, 0),
  };
}

async function fromFallback() {
  const user = await rest(`/users/${LOGIN}`);
  let stars = 0;
  let repos = 0;
  for (let page = 1; ; page += 1) {
    const list = await rest(`/users/${LOGIN}/repos?per_page=100&type=owner&page=${page}`);
    for (const repo of list) {
      if (repo.private) continue;
      repos += 1;
      stars += repo.stargazers_count;
    }
    if (list.length < 100) break;
  }

  const since = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const query = encodeURIComponent(`author:${LOGIN} author-date:>=${since}`);
  const search = await rest(`/search/commits?q=${query}&per_page=1`);

  const page = await fetch(`https://github.com/users/${LOGIN}/contributions`, {
    headers: { 'User-Agent': 'profile-stats-updater' },
  });
  const html = await page.text();
// in README.md. Runs daily from .github/workflows/update-stats.yml with the
// workflow's built-in GITHUB_TOKEN, so no personal token is stored anywhere.
//
// Primary source: one GraphQL call (contributionsCollection + public repos).
// If GraphQL is not available to the token, it falls back to the public REST
// API for repos and stars, the public commit search for commits, and the
// public contributions page for contributions.

import { readFileSync, writeFileSync } from 'node:fs';

const LOGIN = process.env.GH_LOGIN ?? 'muhammed-a-coder';
const TOKEN = process.env.GITHUB_TOKEN ?? '';
const README = 'README.md';
const START = '<!-- STATS:START -->';
const END = '<!-- STATS:END -->';

const headers = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'profile-stats-updater',
};
// The workflow always supplies GITHUB_TOKEN. Leaving the header off when there
// is no token keeps the script runnable by hand against the public endpoints.
if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;

async function rest(path) {
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) throw new Error(`REST ${path} -> ${res.status} ${await res.text()}`);
  return res.json();
}

async function graphql(query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
  });
  const body = await res.json();
  if (!res.ok || body.errors) {
    throw new Error(`GraphQL -> ${res.status} ${JSON.stringify(body.errors ?? body)}`);
  }
  return body.data;
}

async function fromGraphQL() {
  const data = await graphql(
    `query ($login: String!) {
       user(login: $login) {
         contributionsCollection {
           totalContributions
           totalCommitContributions
         }
         repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
           totalCount
           nodes { stargazerCount }
         }
       }
     }`,
    { login: LOGIN },
  );
  const user = data.user;
  if (!user) throw new Error('GraphQL returned no user');
  return {
    commits: user.contributionsCollection.totalCommitContributions,
    contributions: user.contributionsCollection.totalContributions,
    repos: user.repositories.totalCount,
    stars: user.repositories.nodes.reduce((sum, n) => sum + n.stargazerCount, 0),
  };
}

async function fromFallback() {
  const user = await rest(`/users/${LOGIN}`);
  let stars = 0;
  let repos = 0;
  for (let page = 1; ; page += 1) {
    const list = await rest(`/users/${LOGIN}/repos?per_page=100&type=owner&page=${page}`);
    for (const repo of list) {
      if (repo.private) continue;
      repos += 1;
      stars += repo.stargazers_count;
    }
    if (list.length < 100) break;
  }

  const since = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const query = encodeURIComponent(`author:${LOGIN} author-date:>=${since}`);
  const search = await rest(`/search/commits?q=${query}&per_page=1`);

  const page = await fetch(`https://github.com/users/${LOGIN}/contributions`, {
    headers: { 'User-Agent': 'profile-stats-updater' },
  });
  const html = await page.text();
  const match = html.match(/([\d,]+)\s+contributions\s+in the last year/);
  if (!match) throw new Error('Could not read the contributions page');

  return {
    commits: search.total_count,
    contributions: Number(match[1].replace(/,/g, '')),
    repos: user.public_repos ?? repos,
    stars,
  };
}

function block({ commits, contributions, repos, stars }) {
  return [
    START,
    `| ${commits} | ${contributions} | ${repos} | ${stars} |`,
    '|:--:|:--:|:--:|:--:|',
    '| <sub>COMMITS</sub> | <sub>CONTRIBUTIONS</sub> | <sub>PUBLIC REPOS</sub> | <sub>STARS</sub> |',
    END,
  ].join('\n');
}

let stats;
try {
  stats = await fromGraphQL();
  console.log('Source: GraphQL');
} catch (error) {
  console.warn(`GraphQL failed (${error.message}); falling back to public endpoints`);
  stats = await fromFallback();
  console.log('Source: public REST + contributions page');
}

for (const [key, value] of Object.entries(stats)) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`Refusing to write a bad ${key}: ${value}`);
  }
}

const readme = readFileSync(README, 'utf8');
const start = readme.indexOf(START);
const end = readme.indexOf(END);
if (start === -1 || end === -1 || end < start) {
  throw new Error('Stats markers not found in README.md');
}

const next = readme.slice(0, start) + block(stats) + readme.slice(end + END.length);
if (next === readme) {
  console.log('Numbers already current:', stats);
  process.exit(0);
}
writeFileSync(README, next);
console.log('Updated:', stats);
