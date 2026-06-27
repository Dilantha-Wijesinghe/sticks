"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/visuals/icons";
import { cn } from "@/lib/cn";

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Today", icon: "today" },
  { href: "/insights", label: "Stats", icon: "stats" },
  { href: "/calendar", label: "Days", icon: "calendar" },
  { href: "/cigarettes", label: "Cigs", icon: "cig" },
  { href: "/settings", label: "Setup", icon: "settings" },
];

export function PixelTabBar() {
  const pathname = usePathname();

  return (
    <nav
      className="sticky bottom-0 z-30 bg-surface border-t-[3px] border-ink"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="Primary"
    >
      <ul className="grid grid-cols-5 max-w-md mx-auto">
        {TABS.map((tab) => {
          const active =
            tab.href === "/"
              ? pathname === "/"
              : pathname.startsWith(tab.href);
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 select-none",
                  "pixel-press-sm transition-colors",
                  active ? "text-ember" : "text-muted hover:text-ink",
                )}
              >
                <Icon name={tab.icon} pixel={3} className={active ? "anim-ember" : ""} />
                <span className="font-pixel text-[9px] uppercase tracking-wide">
                  {tab.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
