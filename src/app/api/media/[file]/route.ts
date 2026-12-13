import { NextRequest, NextResponse } from "next/server";
import { readMediaFile } from "@/lib/backendStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ file: string }> }
) {
  const { file } = await context.params;
  const media = await readMediaFile(decodeURIComponent(file));
  if (!media) {
    return new NextResponse("Not found", { status: 404 });
  }
  return new NextResponse(new Uint8Array(media.buf), {
    status: 200,
    headers: {
      "Content-Type": media.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
