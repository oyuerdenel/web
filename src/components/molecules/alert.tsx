import { ReactNode } from "react";

import { PiWarningCircleThin, PiXCircleThin, PiInfoThin } from "react-icons/pi";

/**
 * @deprecated use Alert from @heroui/react
 */
export default function Alert({
  children,
  icon,
  title,
  variant = "warning",
}: {
  children: ReactNode;
  icon?: ReactNode;
  title?: ReactNode;
  variant?: "warning" | "danger" | "info" | string;
}) {
  var titleColor = "";
  var borderColor = "border-default";
  switch (variant) {
    case "warning":
      titleColor = "text-warning";
      borderColor = "border-warning";
      icon = <PiWarningCircleThin className={`text-[2.75rem] ${titleColor}`} />;
      break;

    case "danger":
      titleColor = "text-danger";
      borderColor = "border-danger";
      icon = <PiXCircleThin className={`text-[2.75rem] ${titleColor}`} />;
      break;

    case "info":
      titleColor = "text-default";
      borderColor = "border-default";
      icon = <PiInfoThin className={`text-[2.75rem] ${titleColor}`} />;
      break;
  }
  return (
    <div
      className={`flex flex-row py-sm px-md items-center gap-md bg-content1 rounded-lg border-b ${borderColor}`}
    >
      {icon && <div>{icon}</div>}
      <div className="flex flex-col">
        {title && <div className={titleColor}>{title}</div>}
        <div className="text-default-600">{children}</div>
      </div>
    </div>
  );
}
