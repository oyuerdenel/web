import { ReactNode } from "react";

export default function Section({ children, className }: { children: ReactNode; className?:string }) {
  return <div className={`flex flex-col gap-sm ${className}`}>{children}</div>;
}
