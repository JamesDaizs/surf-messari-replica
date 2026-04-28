import Link from "next/link";
import { ReportCover } from "./ReportCover";
import { formatReportDate } from "@/lib/research";

export type ProtocolReportCardInput = {
  projectName: string;
  symbol?: string;
  logoUrl?: string;
  category?: string;
  href: string;
  publishedAt: number;
};

/**
 * Square-ish "State of X" card used in the Protocol Reporting carousel.
 */
export function ProtocolReportCard({ data }: { data: ProtocolReportCardInput }) {
  const title = `State of ${data.projectName} Q1 2026`;
  return (
    <Link
      href={data.href}
      className="group block w-[280px] shrink-0 overflow-hidden rounded-xl border border-border/60 bg-card transition-all hover:border-primary/40"
    >
      <ReportCover
        title={`State of ${data.projectName}`}
        category={data.category ?? "Protocol Reporting"}
        logoUrl={data.logoUrl}
        symbol={data.symbol}
        variant="card"
      />
      <div className="space-y-1 p-3">
        <h4 className="line-clamp-1 text-sm font-semibold transition-colors group-hover:text-primary">
          {title}
        </h4>
        <p className="text-[11px] text-muted-foreground">
          Quarterly recap · {formatReportDate(data.publishedAt)}
        </p>
      </div>
    </Link>
  );
}
