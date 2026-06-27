import { PixelArt } from "./PixelArt";

/**
 * Monochrome pixel glyphs. They render in `currentColor`, so a parent's text
 * color drives them (e.g. ember when a tab is active, muted when not).
 */
const GLYPHS: Record<string, string[]> = {
  // tabs
  today: [
    "         ",
    "  X   X  ",
    " XXXXXXX ",
    "XX     XX",
    "XX     XX",
    "XX     XX",
    " XXXXXXX ",
    "         ",
    "         ",
  ],
  stats: [
    "         ",
    "         ",
    "       XX",
    "       XX",
    "    XX XX",
    "    XX XX",
    " XX XX XX",
    " XXXXXXXX",
    "         ",
  ],
  calendar: [
    "  X   X  ",
    " XXXXXXX ",
    " XXXXXXX ",
    " X     X ",
    " X XX X X",
    " X     X ",
    " X XX X X",
    " XXXXXXX ",
    "         ",
  ],
  cig: [
    "         ",
    "         ",
    " XXXXXXXX",
    " X   XXXX",
    " XXXXXXXX",
    "         ",
    "         ",
    "         ",
    "         ",
  ],
  settings: [
    "         ",
    "  XX     ",
    "  XX     ",
    "XXXXXXXXX",
    "  XX     ",
    "      XX ",
    "XXXXXXXXX",
    "      XX ",
    "         ",
  ],
  // utility
  plus: [
    "         ",
    "   XXX   ",
    "   XXX   ",
    "XXXXXXXXX",
    "XXXXXXXXX",
    "XXXXXXXXX",
    "   XXX   ",
    "   XXX   ",
    "         ",
  ],
  flame: [
    "    X    ",
    "   XX    ",
    "  XXXX   ",
    " XX  XX  ",
    " X    X  ",
    " X   XX  ",
    " XX  XX  ",
    "  XXXX   ",
    "         ",
  ],
  trash: [
    "  XXXXX  ",
    " XXXXXXX ",
    "XXXXXXXXX",
    " X     X ",
    " X X X X ",
    " X X X X ",
    " X X X X ",
    " XXXXXXX ",
    "         ",
  ],
  download: [
    "   XXX   ",
    "   XXX   ",
    "   XXX   ",
    "X  XXX  X",
    "XXXXXXXXX",
    " XXXXXXX ",
    "  XXXXX  ",
    "   XXX   ",
    "XXXXXXXXX",
  ],
  upload: [
    "   XXX   ",
    "  XXXXX  ",
    " XXXXXXX ",
    "X  XXX  X",
    "   XXX   ",
    "   XXX   ",
    "   XXX   ",
    "XXXXXXXXX",
    "         ",
  ],
  undo: [
    "         ",
    "  XX     ",
    " X       ",
    " X XXXX  ",
    " XX    X ",
    "       X ",
    "      X  ",
    "         ",
    "         ",
  ],
  close: [
    "         ",
    " X     X ",
    " XX   XX ",
    "  XX XX  ",
    "   XXX   ",
    "  XX XX  ",
    " XX   XX ",
    " X     X ",
    "         ",
  ],
  check: [
    "         ",
    "       XX",
    "      XX ",
    "X    XX  ",
    "XX  XX   ",
    " XXXX    ",
    "  XX     ",
    "         ",
    "         ",
  ],
  chevronL: [
    "    X    ",
    "   XX    ",
    "  XX     ",
    " XX      ",
    "  XX     ",
    "   XX    ",
    "    X    ",
    "         ",
    "         ",
  ],
  chevronR: [
    "    X    ",
    "    XX   ",
    "     XX  ",
    "      XX ",
    "     XX  ",
    "    XX   ",
    "    X    ",
    "         ",
    "         ",
  ],
  edit: [
    "      XX ",
    "     XXX ",
    "    XXX  ",
    "   XXX   ",
    "  XXX    ",
    " XXX     ",
    " XX      ",
    " XXX     ",
    "         ",
  ],
  music: [
    "    XXXXX",
    "    X    ",
    "    X    ",
    "    X    ",
    "  X X    ",
    " XX X    ",
    " X  X    ",
    " XXXX    ",
    "         ",
  ],
  musicOff: [
    "X   XXXXX",
    " X  X    ",
    "  X X    ",
    "   XX    ",
    "  X X    ",
    " XX XX   ",
    " X  X X  ",
    " XXXX  X ",
    "        X",
  ],
};

export type IconName = keyof typeof GLYPHS;
export const ICON_NAMES = Object.keys(GLYPHS) as IconName[];

const MONO = { X: "currentColor" };

export function Icon({
  name,
  pixel = 2,
  className,
  title,
}: {
  name: IconName;
  pixel?: number;
  className?: string;
  title?: string;
}) {
  return (
    <PixelArt
      grid={GLYPHS[name]}
      palette={MONO}
      pixel={pixel}
      className={className}
      title={title}
    />
  );
}
