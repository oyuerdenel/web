import { ReactNode } from "react";

export default function Title({ children, className }: { children: ReactNode, className?: string }) {
  return <span className={`font-semibold ${className}`}>{children || "\u00A0"}</span>;
}
