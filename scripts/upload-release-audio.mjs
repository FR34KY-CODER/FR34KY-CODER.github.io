import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
function flag(name, fallback) {
  const idx = args.indexOf(name);
  if (idx === -1) return fallback;
  return args[idx + 1] ?? fallback;
}
const hasFlag = (name) => args.includes(name);

const TAG = flag("--tag", "audio-library-v1");
const CONCURRENCY = Math.max(1, Math.min(8, Number(flag("--concurrency", "4")) || 4));
const LIMIT = Number(flag("--limit", "0")) || 0;
const DRY_RUN = hasFlag("--dry-run");
const FORCE = hasFlag("--force");
const DIR = join(process.cwd(), "public", "music", "downloads");

function parseGitHubRepo() {
  const explicit = flag("--repo", "");
  if (explicit) {
    const [owner, repo] = explicit.split("/");
    if (!owner || !repo) throw new Error(`Invalid --repo value: ${explicit}`);
    return { owner, repo };
  }
  const remote = execFileSync("git", ["remote", "get-url", "origin"], {
    encoding: "utf8",
  }).trim();
  const match = remote.match(/github\.com[:/]([^/]+)\/([^/]+?)(?:\.git)?$/i);
  if (!match) throw new Error(`Cannot parse GitHub owner/repo from origin: ${remote}`);
  return { owner: match[1], repo: match[2] };
}

function getToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN.trim();
  if (process.env.GH_TOKEN) return process.env.GH_TOKEN.trim();
  try {
    const ghToken = execFileSync("gh", ["auth", "token"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (ghToken) return ghToken;
  } catch {}
  try {
    const cred = execFileSync("git", ["credential", "fill"], {
      input: "protocol=https\nhost=github.com\n\n",
      encoding: "utf8",
      stdio: ["pipe", "pipe", "ignore"],
    });
    const match = cred.match(/^password=(.+)$/m);
    if (match?.[1]) return match[1].trim();
  } catch {}
  throw new Error(
    "No GitHub token found. Set GITHUB_TOKEN, sign in via `gh auth login`, or configure Git Credential Manager."
  );
}

async function ghJson(url, token, init = {}) {
  const res = await fetch(url, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "User-Agent": "portfolio-audio-uploader",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init.headers || {}),
    },
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {}
  return { ok: res.ok, status: res.status, data, text };
}

async function ensureRelease(owner, repo, tag, token) {
  const base = `https://api.github.com/repos/${owner}/${repo}/releases`;
  const existing = await ghJson(`${base}/tags/${encodeURIComponent(tag)}`, token);
  if (existing.ok) return existing.data;
  if (existing.status !== 404) {
    throw new Error(`Failed checking release ${tag}: HTTP ${existing.status} ${existing.text}`);
  }
  const repoInfo = await ghJson(`https://api.github.com/repos/${owner}/${repo}`, token);
  const target = repoInfo.data?.default_branch || "main";
  const created = await ghJson(base, token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      tag_name: tag,
      target_commitish: target,
      name: "Portfolio Audio Library v1",
      body: "MP3 audio files streamed by the Listening Room on GitHub Pages.",
      draft: false,
      prerelease: false,
    }),
  });
  if (!created.ok) {
    throw new Error(
      `Failed creating release ${tag}: HTTP ${created.status} ${created.data?.message || created.text}`
    );
  }
  return created.data;
}

async function listReleaseAssets(owner, repo, releaseId, token) {
  const assets = new Map();
  for (let page = 1; page <= 15; page++) {
    const res = await ghJson(
      `https://api.github.com/repos/${owner}/${repo}/releases/${releaseId}/assets?per_page=100&page=${page}`,
      token
    );
    if (!res.ok) throw new Error(`Failed listing assets: HTTP ${res.status}`);
    for (const asset of res.data) {
      assets.set(asset.name, { id: asset.id, size: asset.size });
    }
    if (res.data.length < 100) break;
  }
  return assets;
}

async function uploadOne(owner, repo, releaseId, fileName, filePath, token) {
  const buf = readFileSync(filePath);
  const url = `https://uploads.github.com/repos/${owner}/${repo}/releases/${releaseId}/assets?name=${encodeURIComponent(fileName)}`;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${token}`,
          "User-Agent": "portfolio-audio-uploader",
          "X-GitHub-Api-Version": "2022-11-28",
          "Content-Type": "audio/mpeg",
          "Content-Length": String(buf.byteLength),
        },
        body: buf,
        signal: AbortSignal.timeout(120000),
      });
      if (res.ok) return await res.json();
      const body = await res.text();
      if (res.status === 422 && body.includes("already_exists")) {
        return { alreadyExists: true };
      }
      if (res.status >= 500 || res.status === 429) {
        await new Promise((r) => setTimeout(r, attempt * 2000));
        continue;
      }
      throw new Error(`HTTP ${res.status}: ${body.slice(0, 200)}`);
    } catch (err) {
      if (attempt === 3) throw err;
      await new Promise((r) => setTimeout(r, attempt * 2000));
    }
  }
}

async function main() {
  const { owner, repo } = parseGitHubRepo();
  const files = readdirSync(DIR)
    .filter((f) => f.toLowerCase().endsWith(".mp3"))
    .sort();
  if (!files.length) {
    console.log("No MP3 files found in public/music/downloads.");
    return;
  }
  if (files.length > 1000) {
    throw new Error(
      `Found ${files.length} MP3 files, exceeding GitHub's 1,000-asset per-release limit.`
    );
  }
  const targetFiles = LIMIT > 0 ? files.slice(0, LIMIT) : files;
  const totalMB = (
    targetFiles.reduce((sum, f) => sum + statSync(join(DIR, f)).size, 0) /
    1048576
  ).toFixed(2);
  console.log(
    `Repo: ${owner}/${repo} | Tag: ${TAG} | Local MP3s: ${targetFiles.length} (${totalMB} MB)`
  );

  if (DRY_RUN) {
    console.log("Dry run complete.");
    return;
  }

  const token = getToken();
  const release = await ensureRelease(owner, repo, TAG, token);
  const existing = await listReleaseAssets(owner, repo, release.id, token);
  console.log(`Release ID: ${release.id} | Existing assets: ${existing.size}`);

  const queue = [];
  let skipped = 0;
  for (const name of targetFiles) {
    const filePath = join(DIR, name);
    const size = statSync(filePath).size;
    const prev = existing.get(name);
    if (!FORCE && prev && prev.size === size) {
      skipped++;
      continue;
    }
    queue.push({ name, filePath, size, staleId: prev?.id ?? null });
  }

  console.log(`Skipped (already uploaded): ${skipped} | Pending upload: ${queue.length}`);
  if (!queue.length) return;

  let uploaded = 0;
  let failed = 0;
  let cursor = 0;

  async function worker() {
    while (true) {
      const idx = cursor++;
      if (idx >= queue.length) return;
      const item = queue[idx];
      try {
        if (item.staleId) {
          await ghJson(
            `https://api.github.com/repos/${owner}/${repo}/releases/assets/${item.staleId}`,
            token,
            { method: "DELETE" }
          );
        }
        await uploadOne(owner, repo, release.id, item.name, item.filePath, token);
        uploaded++;
        if (uploaded % 20 === 0 || uploaded === queue.length) {
          console.log(
            `Progress: ${uploaded}/${queue.length} uploaded (${failed} failed, ${skipped} skipped)`
          );
        }
      } catch (err) {
        failed++;
        console.error(`Failed ${item.name}:`, err instanceof Error ? err.message : err);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  console.log(
    `Finished: ${uploaded} uploaded, ${skipped} skipped, ${failed} failed.`
  );
  if (failed > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
