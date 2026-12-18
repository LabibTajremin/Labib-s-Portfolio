// Where admin edits are saved.
//
// Production: commits to the GitHub repo (content/*.json + images under public/),
// and Vercel redeploys the site from that commit.
// Local dev without GITHUB_TOKEN: writes straight to the working tree.

import { promises as fs } from "fs";
import path from "path";
import type { Project, SiteContent } from "@/types";

const REPO = process.env.GITHUB_REPO || "LabibTajremin/Labib-s-Portfolio";
const BRANCH = process.env.GITHUB_BRANCH || "main";
const API = "https://api.github.com";

export const SITE_PATH = "content/site.json";
export const PROJECTS_PATH = "content/projects.json";

export function storageMode(): "github" | "local" | "none" {
  if (process.env.GITHUB_TOKEN) return "github";
  if (process.env.NODE_ENV !== "production") return "local";
  return "none";
}

export function repoInfo() {
  return { repo: REPO, branch: BRANCH };
}

async function gh<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API}/repos/${REPO}${url}`, {
    ...init,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      ...(init.headers ?? {})
    }
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub ${init.method ?? "GET"} ${url} failed (${res.status}): ${body.slice(0, 300)}`);
  }
  return res.json() as Promise<T>;
}

async function readRepoFile(p: string): Promise<string> {
  const data = await gh<{ content: string; encoding: string }>(`/contents/${p}?ref=${encodeURIComponent(BRANCH)}`);
  return Buffer.from(data.content, "base64").toString("utf8");
}

/** Latest saved content (from GitHub when configured, so edits never build on a stale deploy). */
export async function loadContent(): Promise<{ site: SiteContent; projects: Project[] }> {
  if (storageMode() === "github") {
    const [site, projects] = await Promise.all([readRepoFile(SITE_PATH), readRepoFile(PROJECTS_PATH)]);
    return { site: JSON.parse(site), projects: JSON.parse(projects) };
  }
  const root = process.cwd();
  const [site, projects] = await Promise.all([
    fs.readFile(path.join(root, SITE_PATH), "utf8"),
    fs.readFile(path.join(root, PROJECTS_PATH), "utf8")
  ]);
  return { site: JSON.parse(site), projects: JSON.parse(projects) };
}

/** Upload one image. GitHub mode creates a blob that the next save commits. */
export async function storeImage(repoPath: string, data: Buffer): Promise<{ blobSha?: string }> {
  if (storageMode() === "github") {
    const blob = await gh<{ sha: string }>(`/git/blobs`, {
      method: "POST",
      body: JSON.stringify({ content: data.toString("base64"), encoding: "base64" })
    });
    return { blobSha: blob.sha };
  }
  const abs = path.join(process.cwd(), repoPath);
  await fs.mkdir(path.dirname(abs), { recursive: true });
  await fs.writeFile(abs, data);
  return {};
}

type Change =
  | { path: string; text: string }
  | { path: string; blobSha: string }
  | { path: string; delete: true };

/** Write all changes as a single commit (or to disk locally). Returns the commit URL in GitHub mode. */
export async function commitChanges(changes: Change[], message: string): Promise<{ commitUrl?: string }> {
  if (storageMode() === "local") {
    for (const c of changes) {
      const abs = path.join(process.cwd(), c.path);
      if ("delete" in c) await fs.rm(abs, { force: true });
      else if ("text" in c) await fs.writeFile(abs, c.text);
      // blob uploads were already written by storeImage
    }
    return {};
  }

  const ref = await gh<{ object: { sha: string } }>(`/git/ref/heads/${BRANCH}`);
  const parent = await gh<{ tree: { sha: string } }>(`/git/commits/${ref.object.sha}`);
  const tree = await gh<{ sha: string }>(`/git/trees`, {
    method: "POST",
    body: JSON.stringify({
      base_tree: parent.tree.sha,
      tree: changes.map((c) =>
        "delete" in c
          ? { path: c.path, mode: "100644", type: "blob", sha: null }
          : "text" in c
            ? { path: c.path, mode: "100644", type: "blob", content: c.text }
            : { path: c.path, mode: "100644", type: "blob", sha: c.blobSha }
      )
    })
  });
  const commit = await gh<{ sha: string; html_url: string }>(`/git/commits`, {
    method: "POST",
    body: JSON.stringify({ message, tree: tree.sha, parents: [ref.object.sha] })
  });
  await gh(`/git/refs/heads/${BRANCH}`, { method: "PATCH", body: JSON.stringify({ sha: commit.sha, force: false }) });
  return { commitUrl: commit.html_url };
}

/** Every image path under /public that the content points at. */
// Every image field the admin can upload to must be listed here: on save, an
// upload that nothing here points at is dropped instead of committed.
export function referencedImages(site: SiteContent, projects: Project[]): Set<string> {
  const out = new Set<string>();
  const add = (src?: string) => {
    if (src && src.startsWith("/")) out.add(src);
  };
  add(site.profile.photo);
  add(site.profile.resume);
  site.socials.forEach((s) => add(s.avatar));
  site.experience.forEach((e) => add(e.logo));
  site.education.forEach((e) => add(e.logo));
  projects.forEach((p) => {
    p.screenshots?.forEach((s) => {
      add(s.src);
      add(s.poster);
    });
    p.testimonials?.forEach((t) => add(t.logo));
  });
  return out;
}

/** Only files the admin panel itself manages may be deleted. */
export function isManagedImage(src: string) {
  return /^\/(uploads|projects)\/[\w\-./]+\.(webp|png|jpe?g|gif|avif|mp4|webm|pdf)$/i.test(src) && !src.includes("..");
}
