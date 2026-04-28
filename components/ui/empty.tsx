import { cn } from "@/lib/utils";

export function Empty({
  title = "No data available",
  description,
  className,
}: {
  title?: string;
  description?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-border/60 bg-muted/30 px-6 py-10 text-center",
        className,
      )}
    >
      <span className="text-sm font-medium text-foreground">{title}</span>
      {description ? (
        <span className="mt-1 max-w-md text-xs text-muted-foreground">
          {description}
        </span>
      ) : null}
    </div>
  );
}
