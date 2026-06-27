import type { CigPattern, CigType } from "@/types";
import { PixelArt } from "./PixelArt";

/**
 * Builds a horizontal cigarette grid. Identity comes from the type's `color`
 * (paper) and `accentColor` (band) plus the `pattern` silhouette, so every
 * configured cigarette looks distinct.
 *
 * Legend: D outline · E ember · P paper · A accent band · F filter · ' ' empty
 */
function buildStick(pattern: CigPattern, lit: boolean): string[] {
  const tip = lit ? "E" : "P";
  switch (pattern) {
    case "slim":
      return [
        "DDDDDDDDDDDDDDD",
        `${tip}PPPPPPPPAFFFD`,
        "DDDDDDDDDDDDDDD",
      ];
    case "menthol":
      return [
        "DDDDDDDDDDDDDDDD",
        `${tip}PPPPAPPPPAFFFD`,
        `${tip}PPPPAPPPPAFFFD`,
        `${tip}PPPPAPPPPAFFFD`,
        "DDDDDDDDDDDDDDDD",
      ];
    case "clove":
      return [
        "DDDDDDDDDDDDDDDD",
        `${tip}PPPPPPPPPPAAAD`,
        `${tip}PPPPPPPPPPAAAD`,
        `${tip}PPPPPPPPPPAAAD`,
        "DDDDDDDDDDDDDDDD",
      ];
    case "roll":
      // hand-rolled: tapered, no filter, twisted end
      return [
        " DDDDDDDDDDDDD",
        `${tip}PPPPPPPPPPPAD`,
        `${tip}PPPPPPPPPPPAD`,
        `${tip}PPPPPPPPPPPAD`,
        " DDDDDDDDDDDDD",
      ];
    case "classic":
    default:
      return [
        "DDDDDDDDDDDDDDDD",
        `${tip}PPPPPPPPPPAFFFD`,
        `${tip}PPPPPPPPPPAFFFD`,
        `${tip}PPPPPPPPPPAFFFD`,
        "DDDDDDDDDDDDDDDD",
      ];
  }
}

function stickPalette(type: CigType) {
  return {
    D: "var(--color-ink)",
    E: "var(--color-ember)",
    P: type.color,
    A: type.accentColor,
    F: "var(--color-gold)",
  };
}

export function StickSprite({
  type,
  lit = false,
  pixel = 4,
  className,
}: {
  type: CigType;
  lit?: boolean;
  pixel?: number;
  className?: string;
}) {
  return (
    <PixelArt
      grid={buildStick(type.pattern, lit)}
      palette={stickPalette(type)}
      pixel={pixel}
      className={className}
      title={`${type.name} cigarette`}
    />
  );
}

// A stubbed-out butt for the ashtray. Paper is charred (ash/char), but the
// accent band stays so you can still tell types apart in the pile.
const BUTT_GRID = [
  "DDDDDDD",
  "SCCAFFD",
  "SCCAFFD",
  "DDDDDDD",
];

export function ButtSprite({
  type,
  pixel = 4,
  className,
}: {
  type: CigType;
  pixel?: number;
  className?: string;
}) {
  return (
    <PixelArt
      grid={BUTT_GRID}
      palette={{
        D: "var(--color-ink)",
        S: "var(--color-ash)",
        C: "#5b524b",
        A: type.accentColor,
        F: "var(--color-gold)",
      }}
      pixel={pixel}
      className={className}
    />
  );
}
