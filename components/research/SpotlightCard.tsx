import Link from "next/link";
import { ReportCover } from "./ReportCover";
import { pickAnalyst, formatReportDate } from "@/lib/research";

export type SpotlightInput = {
  title: string;
  category: string;
  href: string;
  symbol?: string;
  logoUrl?: string;
  publishedAt: number; // unix seconds
  summary?: string;
  /** Pen-name seed: project slug, symbol, or title */
  authorSeed: string;
};

export function SpotlightCard({ data }: { data: SpotlightInput }) {
  const author = pickAnalyst(data.authorSeed);
  return (
    <article className="flex h-full flex-col gap-4">
      <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        Research Spotlight
      </div>

      <Link
        href={data.href}
        className="group block overflow-hidden rounded-xl border border-border/60 bg-card transition-all hover:border-primary/40 hover:shadow-[0_0_0_1px] hover:shadow-primary/30"
      >
        <ReportCover
          title={data.title}
          category={data.category}
          logoUrl={data.logoUrl}
          symbol={data.symbol}
          variant="wide"
        />
        <div className="space-y-3 p-5">
          {data.summary ? (
            <p className="line-clamp-3 text-sm text-muted-foreground">
              {data.summary}
            </p>
          ) : null}

          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/40 to-primary/10 text-[10px] font-bold text-primary ring-1 ring-primary/30">
                {author.initials}
              </span>
              <div className="flex min-w-0 flex-col leading-tight">
                <span className="truncate text-xs font-medium">{author.name}</span>
                <span className="text-[11px] text-muted-foreground">
                  {formatReportDate(data.publishedAt)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}
