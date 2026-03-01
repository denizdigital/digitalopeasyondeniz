import Link from "next/link";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary";

const base =
  "inline-flex min-h-[44px] items-center justify-center rounded-md px-4 text-sm " +
  "focus:outline-none focus:ring-2 focus:ring-ddo-accent/40 " +
  "motion-reduce:transition-none";

const primary =
  "border border-ddo-accent/70 text-ddo-white hover:border-ddo-accent";
const secondary =
  "border border-ddo-white/10 text-ddo-white hover:border-ddo-accent/60";

export function ButtonLink({
  href,
  children,
  variant = "secondary",
  className,
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(base, variant === "primary" ? primary : secondary, className)}
    >
      {children}
    </Link>
  );
}
