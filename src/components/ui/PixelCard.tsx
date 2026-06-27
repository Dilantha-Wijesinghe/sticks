import { cn } from "@/lib/cn";

export function PixelCard({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("pixel-box p-4", className)} {...props}>
      {children}
    </div>
  );
}
