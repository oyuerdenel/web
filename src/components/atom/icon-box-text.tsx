import { ReactNode } from "react";
import BoxText from "./box-text";

export default function IconBoxText({
  children,
  subtitle,
  icon,
}: {
  children: ReactNode;
  subtitle: ReactNode;
  icon: ReactNode;
}) {
  return (
    <div className="flex flex-row items-center gap-sm">
      <div>{icon}</div>
      <BoxText subtitle={subtitle}>{children}</BoxText>
    </div>
  );
}
