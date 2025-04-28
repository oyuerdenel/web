import { ReactNode } from "react";
import { Image } from "@heroui/react";
export default function Panel({
  children,
  className = "",
  imgSrc,
}: {
  children: ReactNode;
  className?: string;
  imgSrc?: string;
}) {
  return (
    <div
      className={`flex flex-row px-md py-sm border rounded-lg border-content4 gap-sm items-center ${className}`}
    >
      {imgSrc && (
        <Image alt={imgSrc} className="w-6 h-6 object-contain" src={imgSrc} />
      )}
      <div className="flex-col flex">{children}</div>
    </div>
  );
}
