import { ReactNode } from "react";
import Container from "@/components/Container";
import { cn } from "@/lib/cn";

export default function Section({
  children,
  className,
  tight = false,
}: {
  children: ReactNode;
  className?: string;
  tight?: boolean;
}) {
  return (
    <section className={cn(tight ? "py-6" : "py-10", className)}>
      <Container>{children}</Container>
    </section>
  );
}
