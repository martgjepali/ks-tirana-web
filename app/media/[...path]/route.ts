import { getStorage } from "@/lib/storage";
import { query } from "@/lib/db/pool";
import { photoVisible } from "@/lib/data/visibility";

/**
 * Serves processed photos from the configured storage: STORAGE_DIR locally, the
 * private Vercel Blob store on Vercel. Photo access is checked on each request
 * so an unpublished photo stops being served even if its URL has been shared.
 */
const TYPES: Record<string, string> = {
  webp: "image/webp",
  jpg: "image/jpeg",
  png: "image/png",
  avif: "image/avif",
  pdf: "application/pdf", // media kit, org chart (uploaded in admin)
};

export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const key = path.join("/");
  const type = TYPES[key.split(".").pop()?.toLowerCase() ?? ""];
  if (!type) return new Response("Not found", { status: 404 });
  const isPhoto = path[0] === "photos";
  let etag: string | undefined;
  if (isPhoto) {
    if (path.length !== 3 || !/^[0-9a-f-]{36}$/i.test(path[1]) || !/^(sm|md|lg)\.webp$/.test(path[2])) return new Response("Not found", { status: 404 });
    const [photo] = await query<{ visible: boolean; sha256: string }>(
      `SELECT (${photoVisible("p")}) AS visible, p.sha256 FROM photos p WHERE p.storage_key = $1`, [path.slice(0, 2).join("/")],
    );
    if (!photo) return new Response("Not found", { status: 404 });
    if (!photo.visible) {
      const { currentStaff } = await import("@/lib/admin/session");
      if (!await currentStaff()) return new Response("Not found", { status: 404, headers: { "Cache-Control": "private, no-store" } });
    }
    etag = `"${photo.sha256}-${path[2]}"`;
  }
  const cache = isPhoto ? "private, no-cache" : "public, max-age=31536000, immutable";
  if (etag && request.headers.get("if-none-match") === etag) {
    return new Response(null, { status: 304, headers: { "Cache-Control": cache, ETag: etag } });
  }

  let data: Buffer | null;
  try {
    data = await getStorage().get(key);
  } catch {
    data = null; // invalid key
  }
  if (!data) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": type,
      "Content-Length": String(data.length),
      "Cache-Control": cache,
      ...(etag ? { ETag: etag } : {}),
      "X-Content-Type-Options": "nosniff",
    },
  });
}
