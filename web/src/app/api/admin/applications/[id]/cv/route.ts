import { getCurrentUser } from "@/lib/auth";
import { getApplication } from "@/lib/admin/data";
import { adminBucket } from "@/lib/firebase/admin";

// GET → 302 to a 10-minute signed link for the application's CV (docs/TECHNICAL-DESIGN.md §5.3).
// Admins only; everyone else gets a 404 (the route's existence isn't revealed).
// CVs are never public: the link is signed for this one file and expires.

export async function GET(_req: Request, ctx: RouteContext<"/api/admin/applications/[id]/cv">) {
  const user = await getCurrentUser();
  if (!user?.admin) return new Response("Not found", { status: 404 });
  const app = await getApplication((await ctx.params).id);
  if (!app?.cv) return new Response("Not found", { status: 404 });

  try {
    const file = adminBucket().file(app.cv.path);
    // Signing happens locally, so check the file is really there first.
    const [exists] = await file.exists();
    if (!exists) return new Response("This CV file no longer exists in storage.", { status: 404 });
    const [url] = await file.getSignedUrl({
        version: "v4",
        action: "read",
        expires: Date.now() + 10 * 60 * 1000,
        responseDisposition: `attachment; filename="${app.cv.fileName.replace(/[^\w.() -]/g, "_")}"`,
        responseType: app.cv.contentType,
      });
    return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
  } catch (err) {
    console.error("[admin/cv] signed URL failed for %s: %s", app.id, err instanceof Error ? err.message : err);
    return new Response("The CV couldn't be opened. It may have been deleted.", { status: 502 });
  }
}
