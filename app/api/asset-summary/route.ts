import { NextRequest, NextResponse } from "next/server";
import { getProjectDetail } from "@/lib/surf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const symbol = req.nextUrl.searchParams.get("symbol")?.trim();
  if (!symbol) {
    return NextResponse.json({ error: "missing symbol" }, { status: 400 });
  }

  const r = await getProjectDetail(symbol, ["token_info", "overview"]);
  if (!r.ok || !r.data) {
    return NextResponse.json(
      { error: r.ok ? "no data" : (r.error ?? "unknown error") },
      { status: 404 },
    );
  }

  return NextResponse.json({
    symbol: symbol.toUpperCase(),
    name: r.data.overview?.name ?? r.data.token_info?.name ?? symbol.toUpperCase(),
    price: r.data.token_info?.price_usd ?? null,
    change_24h: r.data.token_info?.price_change_24h ?? null,
  });
}
