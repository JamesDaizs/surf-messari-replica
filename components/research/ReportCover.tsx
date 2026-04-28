import { cn } from "@/lib/utils";

/**
 * Map a research category (DeFi, Layer-1, etc.) to a 2-color gradient.
 * Falls back to a deterministic blue/purple when the category is unknown.
 */
const CATEGORY_GRADIENTS: Record<string, [string, string]> = {
  DeFi: ["#1F8A6F", "#7038FF"],
  "Layer-1": ["#0F62FF", "#22D3EE"],
  "Layer-2": ["#5B6CFF", "#22D3EE"],
  Policy: ["#FF5B5B", "#FF8A2C"],
  Privacy: ["#7B2CFF", "#FF2DC8"],
  Macro: ["#FF8A2C", "#FFD15B"],
  AI: ["#22D3EE", "#7B2CFF"],
  Meme: ["#FF2DC8", "#FFD15B"],
  Stablecoins: ["#1F8A6F", "#22D3EE"],
  NFT: ["#FF2DC8", "#7038FF"],
  Gaming: ["#FFD15B", "#FF5B5B"],
  RWA: ["#0F62FF", "#1F8A6F"],
  Trading: ["#5B6CFF", "#FF8A2C"],
  Research: ["#3D7EFF", "#22D3EE"],
  Markets: ["#3D7EFF", "#7038FF"],
};

const FALLBACK_GRADIENTS: [string, string][] = [
  ["#0F62FF", "#22D3EE"],
  ["#5B6CFF", "#7038FF"],
  ["#1F8A6F", "#22D3EE"],
  ["#7B2CFF", "#FF2DC8"],
  ["#FF8A2C", "#FF2DC8"],
  ["#22D3EE", "#7B2CFF"],
];

function hashSeed(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function gradientFor(category: string | undefined, seed: string): [string, string] {
  if (category && CATEGORY_GRADIENTS[category]) return CATEGORY_GRADIENTS[category];
  return FALLBACK_GRADIENTS[hashSeed(seed) % FALLBACK_GRADIENTS.length];
}

export type ReportCoverProps = {
  title: string;
  category?: string;
  /** Optional logo URL — overlaid as a watermark. */
  logoUrl?: string;
  /** Optional symbol — drawn as a badge if no logo present. */
  symbol?: string;
  /** Aspect ratio. "wide" = ~3:2 hero, "tile" = ~1:1 thumbnail. */
  variant?: "wide" | "tile" | "card";
  className?: string;
};

/**
 * Branded cover art generator. Produces a deterministic gradient panel with
 * the report title, category tag, optional token logo, and a "Surf Research"
 * footer mark — matches Messari's research card aesthetic without copying
 * any of their assets.
 */
export function ReportCover({
  title,
  category,
  logoUrl,
  symbol,
  variant = "wide",
  className,
}: ReportCoverProps) {
  const [c1, c2] = gradientFor(category, title);
  const aspect =
    variant === "wide"
      ? "aspect-[3/2]"
      : variant === "tile"
        ? "aspect-square"
        : "aspect-[5/4]";

  const titleSize =
    variant === "wide"
      ? "text-2xl md:text-3xl leading-[1.1]"
      : variant === "tile"
        ? "text-base md:text-lg leading-tight"
        : "text-lg md:text-xl leading-tight";

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-lg",
        aspect,
        className,
      )}
      style={{
        backgroundImage: `radial-gradient(at 20% 10%, ${c1} 0%, transparent 55%), radial-gradient(at 80% 90%, ${c2} 0%, transparent 55%), linear-gradient(135deg, #0A0A14 0%, #14141C 100%)`,
      }}
    >
      {/* Dot pattern overlay */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.18] mix-blend-overlay"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.7) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />
      {/* Diagonal sheen */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(120deg, transparent 40%, rgba(255,255,255,0.18) 50%, transparent 60%)",
        }}
      />

      {/* Title at top-left */}
      <div className="relative z-10 flex h-full flex-col p-4 md:p-5">
        {category ? (
          <span className="inline-flex w-fit items-center rounded-sm bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
            {category}
          </span>
        ) : null}
        <h3
          className={cn(
            "mt-2 max-w-[90%] font-bold text-white drop-shadow",
            titleSize,
          )}
        >
          {title}
        </h3>

        {/* Bottom row: surf badge left, logo or symbol right */}
        <div className="mt-auto flex items-end justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-sm bg-black/35 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/90 backdrop-blur-sm">
            <span
              aria-hidden
              className="inline-block h-1.5 w-1.5 rounded-full bg-white"
            />
            Surf Research
          </span>
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt=""
              className={cn(
                "rounded-full bg-white/10 object-cover ring-2 ring-white/40 backdrop-blur-sm",
                variant === "wide" ? "h-14 w-14" : "h-10 w-10",
              )}
            />
          ) : symbol ? (
            <span
              className={cn(
                "flex items-center justify-center rounded-full bg-white/15 font-mono font-bold text-white ring-2 ring-white/40 backdrop-blur-sm",
                variant === "wide" ? "h-14 w-14 text-lg" : "h-10 w-10 text-xs",
              )}
            >
              {symbol.slice(0, 4).toUpperCase()}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
