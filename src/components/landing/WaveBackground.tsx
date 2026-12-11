import { useId } from "react";
import { cn } from "@/lib/cn";

/**
 * Each wave is a curve; its fill runs down from the curve, and a faint edge is
 * drawn on the curve itself, in the same picture, so the two always move
 * together.
 */
const WAVES = [
  {
    layer: "wave-layer-four",
    curve:
      "M-100 210 C200 120 420 110 650 190 S1030 300 1260 200 S1520 110 1700 180",
    fill: "fade-soft",
    edge: 0.14,
  },
  {
    layer: "wave-layer-one",
    curve:
      "M-100 350 C170 190 350 190 570 300 S950 480 1190 330 S1500 180 1700 300",
    fill: "wave",
    edge: 0.14,
  },
  {
    layer: "wave-layer-two",
    curve:
      "M-120 430 C120 300 330 280 560 390 S950 560 1190 420 S1500 270 1720 390",
    fill: "fade-accent",
    edge: 0.14,
  },
  {
    layer: "wave-layer-three",
    curve:
      "M-100 520 C200 440 420 450 640 500 S1050 590 1280 520 S1520 450 1700 500",
    fill: "fade-soft",
    edge: 0.14,
  },
];

const VIEW = { viewBox: "0 0 1600 640", preserveAspectRatio: "xMidYMid slice" };

/**
 * Slow, soft waves behind the first screen, tinted by the accent colour. It
 * fills its nearest positioned parent and spans the screen's width. Colours
 * come from the tokens (see `.wave-bg` in globals.css), so every accent and
 * both modes work; the motion stops for anyone who asks for less.
 *
 * Every moving part is its own small picture, moved as a whole with a plain
 * translate. The browser paints each one once and then only slides it, which
 * keeps it smooth on tablets; animating shapes inside one big picture made it
 * repaint the lot on every frame and flicker.
 */
export function WaveBackground({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");

  return (
    <div
      aria-hidden="true"
      className={cn(
        "wave-bg pointer-events-none absolute inset-y-0 left-1/2 w-screen -translate-x-1/2 transform-gpu overflow-hidden",
        className,
      )}
    >
      {/* The still backdrop. */}
      <svg className="wave-picture" focusable="false" {...VIEW}>
        <defs>
          <linearGradient id={`${id}-base`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" className="wave-stop-base" />
            <stop offset="55%" className="wave-stop-soft" stopOpacity=".34" />
            <stop offset="100%" className="wave-stop-base" />
          </linearGradient>
        </defs>
        <rect width="1600" height="640" fill={`url(#${id}-base)`} />
      </svg>

      <svg className="wave-picture wave-glows" focusable="false" {...VIEW}>
        <defs>
          <radialGradient id={`${id}-glow-a`}>
            <stop offset="0%" className="wave-stop-accent" stopOpacity=".48" />
            <stop offset="100%" className="wave-stop-accent" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-glow-b`}>
            <stop offset="0%" className="wave-stop-soft" stopOpacity=".72" />
            <stop offset="100%" className="wave-stop-soft" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse
          cx="360"
          cy="170"
          rx="430"
          ry="260"
          fill={`url(#${id}-glow-b)`}
        />
        <ellipse
          cx="1220"
          cy="420"
          rx="500"
          ry="300"
          fill={`url(#${id}-glow-a)`}
        />
      </svg>

      {WAVES.map(({ layer, curve, fill, edge }) => (
        <svg
          key={layer}
          className={`wave-picture wave-layer ${layer}`}
          focusable="false"
          {...VIEW}
        >
          <defs>
            <linearGradient
              id={`${id}-${layer}`}
              x1={fill === "wave" ? "0" : "0"}
              y1="0"
              x2={fill === "wave" ? "1" : "0"}
              y2="1"
            >
              {fill === "wave" ? (
                <>
                  <stop
                    offset="0%"
                    className="wave-stop-soft"
                    stopOpacity=".08"
                  />
                  <stop
                    offset="50%"
                    className="wave-stop-accent"
                    stopOpacity=".24"
                  />
                  <stop
                    offset="100%"
                    className="wave-stop-soft"
                    stopOpacity=".12"
                  />
                </>
              ) : (
                <>
                  <stop
                    offset="0%"
                    className={
                      fill === "fade-accent"
                        ? "wave-stop-accent"
                        : "wave-stop-soft"
                    }
                    stopOpacity={fill === "fade-accent" ? ".26" : ".34"}
                  />
                  <stop
                    offset="100%"
                    className={
                      fill === "fade-accent"
                        ? "wave-stop-accent"
                        : "wave-stop-soft"
                    }
                    stopOpacity={fill === "fade-accent" ? ".03" : ".04"}
                  />
                </>
              )}
            </linearGradient>
          </defs>
          <path
            d={`${curve} L1720 720 L-120 720Z`}
            fill={`url(#${id}-${layer})`}
          />
          <path
            d={curve}
            className="wave-edge"
            strokeOpacity={edge}
            strokeWidth="1"
            fill="none"
          />
        </svg>
      ))}
      {/* The bottom melts into the next section's colour, so the two run on as one. */}
      <div className="wave-fade absolute inset-x-0 bottom-0 h-2/5" />
    </div>
  );
}
