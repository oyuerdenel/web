"use client";
import { cn, Image } from "@nextui-org/react";
import Button from "../atom/button";
import { LuCopy } from "react-icons/lu";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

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
  const t = useTranslations("global");

  return (
    <div className="flex flex-row items-center gap-sm">
      {icon && (
        <Image alt={bank} className="w-8 h-8 min-w-8 object-contain" src={icon} />
      )}
      <div className="flex flex-col">
        <div className="group flex flex-row items-center gap-1">
          {children}
          <div className="invisible group-hover:visible">
            <Button
              isIconOnly
              variant="light"
              className="w-lg h-lg min-w-lg"
              onPress={() => {
                navigator.clipboard.writeText(children);
                toast.info(`${children} ${t("copied")}`);
              }}
            >
              <LuCopy
                size="1.25em"
                className={cn(
                  "group-hover:text-primary",
                  "group-focus-within:text-primary"
                )}
              />
            </Button>
          </div>
        </div>
        <span className="text-sm capitalize text-content6">{name}</span>
      </div>
    </div>
  );
}