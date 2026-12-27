import { getAdminSession } from "@/lib/admin/require-admin";
import { IMPORT_MAX_BYTES } from "@/lib/media-spec";

const TIMEOUT_MS = 20_000;
const PRIVATE_HOST = /^(localhost|.*\.(local|localhost|internal)|\[.*\]|[\d.]+)$/i;

const refuse = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (!(await getAdminSession())) return refuse(401);

  const { url } = await request.json().catch(() => ({ url: "" }));
  const target = URL.canParse(url) ? new URL(url) : null;
  if (target?.protocol !== "https:" || PRIVATE_HOST.test(target.hostname)) return refuse(400);

  try {
    const response = await fetch(target, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; media-import)", Accept: "image/*,video/*" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    const type = response.headers.get("content-type")?.split(";")[0] ?? "";
    if (!response.ok || !response.body) return refuse(502);
    if (!/^(image|video)\//.test(type)) return refuse(415);
    if (Number(response.headers.get("content-length") ?? 0) > IMPORT_MAX_BYTES) return refuse(413);

    let received = 0;
    const capped = response.body.pipeThrough(
      new TransformStream<Uint8Array, Uint8Array>({
        transform(chunk, controller) {
          received += chunk.length;
          if (received > IMPORT_MAX_BYTES) controller.error(new Error("Media is too large"));
          else controller.enqueue(chunk);
        },
      }),
    );
    return new Response(capped, {
      headers: {
        "Content-Type": type,
        "Content-Disposition": "attachment",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return refuse(502);
  }
}
