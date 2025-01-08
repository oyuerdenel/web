import { ReactNode } from "react";

export default function Section({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-sm">{children}</div>;
}
