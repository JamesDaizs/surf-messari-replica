import Link from "next/link";
import { ReportCover } from "./ReportCover";
import { pickAnalyst, formatReportDate } from "@/lib/research";

export type ReportCardInput = {
  title: string;
  category: string;
  href: string;
  symbol?: string;
  logoUrl?: string;
  publishedAt: number;
  authorSeed: string;
  source?: string;
};

/**
 * Compact horizontal card used in the "Latest Reports" 2x3 grid.
 */
export function ReportCard({ data }: { data: ReportCardInput }) {
  const author = pickAnalyst(data.authorSeed);
  return (
    <Link
      href={data.href}
      className="group flex gap-4 rounded-lg border border-border/60 bg-card p-3 transition-all hover:border-primary/40 hover:bg-card/80"
    >
      <div className="w-32 shrink-0">
        <ReportCover
          title={data.title}
          category={data.category}
          logoUrl={data.logoUrl}
          symbol={data.symbol}
          variant="tile"
          className="rounded-md"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-primary">
          {data.category}
        </span>
        <h4 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
          {data.title}
        </h4>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/40 to-primary/10 text-[9px] font-bold text-primary ring-1 ring-primary/30">
              {author.initials}
            </span>
            <div className="flex min-w-0 flex-col leading-tight">
              <span className="truncate text-[11px] font-medium">
                {author.name}
              </span>
              <span className="text-[10px] text-muted-foreground">
                {formatReportDate(data.publishedAt)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
