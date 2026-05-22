import { NextResponse } from "next/server";
import { fetchAndIngestExternalNews } from "@/lib/external-news-ingestion";

function isAuthorized(request: Request): boolean {
  const expected = process.env.CRON_SECRET;
  const incoming = request.headers.get("authorization");
  if (!expected || !incoming) return false;
  return incoming === `Bearer ${expected}` || incoming === expected;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const result = await fetchAndIngestExternalNews();

  return NextResponse.json({
    success: true,
    summary: result,
    timestamp: new Date().toISOString(),
  });
}
