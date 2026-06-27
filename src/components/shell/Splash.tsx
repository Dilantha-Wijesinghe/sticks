import { Logo } from "./Logo";

/** Shown until the store rehydrates from localStorage. */
export function Splash() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-5">
      <div className="anim-ember">
        <Logo pixel={6} />
      </div>
      <div className="font-pixel text-2xl uppercase tracking-widest">Sticks</div>
      <div className="font-pixel text-[10px] uppercase tracking-widest text-muted anim-ember">
        loading…
      </div>
    </div>
  );
}
