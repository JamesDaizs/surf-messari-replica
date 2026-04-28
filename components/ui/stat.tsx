import { cn } from "@/lib/utils";

export function Stat({
  label,
  value,
  sublabel,
  className,
  valueClassName,
}: {
  label: string;
  value: React.ReactNode;
  sublabel?: React.ReactNode;
  className?: string;
  valueClassName?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <span className={cn("text-base font-semibold tabular-nums", valueClassName)}>
        {value}
      </span>
      {sublabel ? (
        <span className="text-xs text-muted-foreground">{sublabel}</span>
      ) : null}
    </div>
  );
}
