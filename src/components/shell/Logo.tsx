import { PixelArt } from "@/components/visuals/PixelArt";

// A lit cigarette with a curl of smoke — the Sticks mark.
const LOGO_GRID = [
  "  s            ",
  " s             ",
  "  s            ",
  "  E WWWWWWWFF  ",
  "  E WWWWWWWFF  ",
  "  E WWWWWWWFF  ",
  "               ",
];

const PALETTE = {
  E: "var(--color-ember)",
  W: "#f4efe2",
  F: "var(--color-gold)",
  s: "var(--color-ash)",
};

export function Logo({ pixel = 4 }: { pixel?: number }) {
  return (
    <PixelArt
      grid={LOGO_GRID}
      palette={PALETTE}
      pixel={pixel}
      title="Sticks"
    />
  );
}
