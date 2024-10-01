import { Image } from "@nextui-org/react";

export default function AccountData({
  children,
  name,
  icon,
  bank,
}: {
  children: string;
  name: string;
  icon?: string;
  bank?: string;
}) {
  return (
    <div className="flex flex-col">
      <div className="flex flex-row items-center gap-1">
        {icon && (
          <Image alt={bank} className="w-4 h-4 object-contain" src={icon} />
        )}
        <span>{children}</span>
      </div>
      <span className="text-sm capitalize text-content6">{name}</span>
    </div>
  );
}