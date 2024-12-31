import { ReactNode } from "react";

export default function SubtitledData({
  children,
  icon,
  subtitle,
  className,
  classNames,
  nowrap = false,
}: {
  icon?: ReactNode;
  children: string;
  subtitle?: ReactNode;
  className?: string;
  classNames?: { subtitle: string };
  nowrap?: boolean;
}) {
  return (
    <div className="flex flex-row items-center gap-sm">
      {icon}
      <div className="flex flex-col items-start w-full">
        <span
          className={`text-base w-full ${className ? className : ""} ${
            nowrap ? "whitespace-nowrap" : ""
          }`}
        >
          {children}
        </span>
        <span
          className={`text-sm w-full text-content6 ${
            classNames?.subtitle ? classNames.subtitle : ""
          }
          ${nowrap ? "whitespace-nowrap" : ""}
          `}
        >
          {subtitle}
        </span>
      </div>
    </div>
  );
}