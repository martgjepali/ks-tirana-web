import type { ReactNode } from "react";

export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

export const StaggerGroup = Reveal;
export const StaggerItem = Reveal;
