import { NextResponse } from "next/server";
import {
  PROJECTS_PATH,
  SITE_PATH,
  commitChanges,
  isManagedImage,
  loadContent,
  referencedImages,
  repoInfo,
  storageMode
} from "@/lib/admin/storage";
import { validateProjects, validateSite } from "@/lib/admin/validate";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const content = await loadContent();
    return NextResponse.json({ ...content, mode: storageMode(), ...repoInfo() });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

type SaveBody = {
  site: unknown;
  projects: unknown;
  uploads?: { path: string; blobSha?: string }[];
  message?: string;
};

export async function PUT(req: Request) {
  if (storageMode() === "none") {
    return NextResponse.json(
      { error: "Saving is not set up. Add GITHUB_TOKEN in the Vercel project settings." },
      { status: 503 }
    );
  }
  let body: SaveBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  try {
    const site = validateSite(body.site);
    const projects = validateProjects(body.projects);
    const before = await loadContent();

    const now = referencedImages(site, projects);
    const old = referencedImages(before.site, before.projects);

    // Commit only uploads that are still used; drop managed images nobody points at any more.
    const uploads = (body.uploads ?? []).filter(
      (u) => u.blobSha && now.has(u.path.replace(/^public/, "")) && isManagedImage(u.path.replace(/^public/, ""))
    );
    const deletes = Array.from(old).filter((src) => !now.has(src) && isManagedImage(src));

    const json = (v: unknown) => JSON.stringify(v, null, 2) + "\n";
    const { commitUrl } = await commitChanges(
      [
        { path: SITE_PATH, text: json(site) },
        { path: PROJECTS_PATH, text: json(projects) },
        ...uploads.map((u) => ({ path: u.path, blobSha: u.blobSha! })),
        ...deletes.map((src) => ({ path: `public${src}`, delete: true as const }))
      ],
      body.message?.slice(0, 120) || "Update site content from the admin panel"
    );
    return NextResponse.json({ ok: true, commitUrl, mode: storageMode(), site, projects });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
