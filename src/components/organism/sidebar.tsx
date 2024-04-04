import { ReactNode } from "react";

export default function SideBar({ children }: { children: ReactNode }) {
  return (
    <div className="absolute h-screen top-0 right-0 center flex items-center overflow-hidden">
      <div className="flex-col content-end">{children}</div>
    </div>
  );
}
