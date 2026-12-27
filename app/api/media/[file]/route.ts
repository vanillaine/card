import { prisma } from "@/lib/prisma";

const FILE = /^([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})\.(?:webp|mp4|webm)$/i;

const notFound = () => new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });

function parseRange(header: string | null, size: number): { start: number; end: number } | null {
  const match = header?.match(/^bytes=(\d*)-(\d*)$/);
  if (!match || (!match[1] && !match[2])) return null;
  if (!match[1]) return { start: Math.max(0, size - Number(match[2])), end: size - 1 };
  return { start: Number(match[1]), end: match[2] ? Math.min(Number(match[2]), size - 1) : size - 1 };
}

export async function GET(request: Request, { params }: { params: Promise<{ file: string }> }) {
  const id = (await params).file.match(FILE)?.[1];
  if (!id) return notFound();

  const media = await prisma.media.findUnique({ where: { id }, select: { data: true, contentType: true } });
  if (!media) return notFound();

  const size = media.data.length;
  const headers = {
    "Content-Type": media.contentType,
    "X-Content-Type-Options": "nosniff",
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
  };

  const range = parseRange(request.headers.get("range"), size);
  if (!range) return new Response(media.data, { headers });
  if (range.start > range.end)
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });

  return new Response(media.data.subarray(range.start, range.end + 1), {
    status: 206,
    headers: { ...headers, "Content-Range": `bytes ${range.start}-${range.end}/${size}` },
  });
}
