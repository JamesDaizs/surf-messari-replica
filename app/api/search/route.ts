import { NextRequest, NextResponse } from "next/server";
import { searchProjects, searchWallets } from "@/lib/surf";
import { isLikelyWallet } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) {
    return NextResponse.json({ projects: [], wallets: [] });
  }

  const wantsWallet = isLikelyWallet(q);

  const [projectsRes, walletsRes] = await Promise.all([
    wantsWallet ? Promise.resolve({ ok: true as const, data: [] }) : searchProjects(q, 8),
    searchWallets(q, 5),
  ]);

  const projects = projectsRes.ok
    ? projectsRes.data.map((p) => ({
        id: p.id,
        name: p.name,
        symbol: p.symbol ?? p.tokens?.[0]?.symbol,
        logo_url: p.logo_url ?? p.tokens?.[0]?.image,
        description: p.description,
      }))
    : [];

  const wallets = walletsRes.ok
    ? walletsRes.data.map((w) => ({
        address: w.address,
        entity_name: w.entity_name,
        entity_type: w.entity_type,
      }))
    : [];

  return NextResponse.json({ projects, wallets });
}
