import { useMemo } from "react";

export interface PixelArtProps {
  /** Rows of single-character cells. " " or "." = transparent. */
  grid: string[];
  /** Maps a cell character to a CSS color. */
  palette: Record<string, string>;
  /** Pixel size in px (each cell becomes a `pixel`×`pixel` square). */
  pixel?: number;
  className?: string;
  /** Accessible label; omit for decorative art (aria-hidden). */
  title?: string;
}

/**
 * Renders a tiny pixel-art image as crisp SVG `<rect>`s. Reused for tab icons,
 * UI glyphs, and cigarette sprites — one renderer, perfectly on-brand.
 */
export function PixelArt({
  grid,
  palette,
  pixel = 4,
  className,
  title,
}: PixelArtProps) {
  const rows = grid.length;
  const cols = grid.reduce((m, r) => Math.max(m, r.length), 0);

  const rects = useMemo(() => {
    const out: { x: number; y: number; fill: string; key: string }[] = [];
    grid.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        const fill = palette[ch];
        if (!fill) continue; // transparent
        out.push({ x, y, fill, key: `${x}-${y}` });
      }
    });
    return out;
  }, [grid, palette]);

  return (
    <svg
      className={`pixel ${className ?? ""}`}
      width={cols * pixel}
      height={rows * pixel}
      viewBox={`0 0 ${cols} ${rows}`}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      shapeRendering="crispEdges"
    >
      {title ? <title>{title}</title> : null}
      {rects.map((r) => (
        <rect key={r.key} x={r.x} y={r.y} width={1} height={1} fill={r.fill} />
      ))}
    </svg>
  );
}
