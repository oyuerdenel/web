import { ReactNode } from "react";

export default function SectionHeader({ children }: { children: ReactNode }) {
  return <span className="font-semibold uppercase">{children}</span>;
}

