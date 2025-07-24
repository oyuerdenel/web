import { ReactNode } from "react";

export default function SubtitledData({
  children,
  icon,
  subtitle,
  className,
  classNames,
  nowrap = false,
  reversed = false
}: {
  icon?: ReactNode;
  children: ReactNode;
  subtitle?: ReactNode;
  className?: string;
  classNames?: { subtitle?: string, container?: string };
  nowrap?: boolean;
  reversed?: boolean;
}) {
  if (!children) children = "\u00A0"

  const _subtitle = <span
    className={`text-sm w-full text-content6 ${classNames?.subtitle ? classNames.subtitle : ""
      }
  ${nowrap ? "whitespace-nowrap" : ""}
  `}
  >
    {subtitle}
  </span>

  return (
    <div className={`flex flex-row items-center gap-sm bg-content1 py-sm px-md ${classNames?.container ? classNames?.container : ""}`}>
      {icon}
      <div className="flex flex-col items-start w-full">
        {reversed && _subtitle}
        <span
          className={`text-base w-full ${className ? className : ""} ${nowrap ? "whitespace-nowrap" : ""
            }`}
        >
          {children}
        </span>
        {!reversed && _subtitle}
      </div>
    </div>
  );
}
