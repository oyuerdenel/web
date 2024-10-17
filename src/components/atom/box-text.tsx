import { ReactNode } from "react";

export default function BoxText({
  children,
  subtitle,
}: {
  children: ReactNode;
  subtitle: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start">
      <span className="font-medium">{children}</span>
      <span className="font-medium text-sm text-content6">{subtitle}</span>
    </div>
  );
}
