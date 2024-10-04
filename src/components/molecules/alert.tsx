import { ReactNode } from "react";
import { PiWarningCircleThin } from "react-icons/pi";

export default function Alert({
  children,
  icon,
  title,
  variant = "warning",
}: {
  children: ReactNode;
  icon?: ReactNode;
  title?: ReactNode;
  variant?: "warning" | string;
}) {
  var titleColor = "";
  var borderColor = "border-default";
  if (variant == "warning") {
    titleColor = "text-warning";
    borderColor = "border-warning"
    icon = <PiWarningCircleThin  className={`text-[2.75rem] ${titleColor}`}/>;
  }
  return (
    <div className={`flex flex-row py-sm px-md items-center gap-md bg-content1 rounded-lg border-b ${borderColor}`}>
      {icon && <div>{icon}</div>}
      <div className="flex flex-col">
        {title && <div className={titleColor}>{title}</div>}
        <div>{children}</div>
      </div>
    </div>
  );
}
