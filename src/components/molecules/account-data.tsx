"use client";
import { cn, Image, Button } from "@heroui/react";
import { LuCopy } from "react-icons/lu";
import { RiSendPlaneFill } from "react-icons/ri";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import React, { ReactNode } from "react";
import { confirmIban, formatIban } from "@/lib/utils";

export default function AccountData({
  children,
  name,
  icon,
  bank,
  bankCode,
  currency,
  disableActions = false,
}: {
  children: string;
  name?: string | null;
  icon?: string | ReactNode;
  bank?: string;
  bankCode?: string;
  currency?: string;
  disableActions?: boolean;
}) {
  const t = useTranslations("global");
  const { push } = useRouter();

  var accountNo = children;
  if (confirmIban(accountNo)) accountNo = formatIban(accountNo) as string;

  return (
    <div className="flex flex-row items-center gap-sm">
      {icon && typeof icon == "string" && (
        <Image
          alt={bank}
          className="w-8 h-8 min-w-8 object-contain"
          src={icon}
        />
      )}
      {!!icon && React.isValidElement(icon) && icon}
      <div className="flex flex-col">
        <div className="group flex flex-row items-center gap-1">
          <span className="whitespace-nowrap">{`${accountNo}${currency ? " " + currency.toUpperCase() : ""
            }`}</span>
          {!disableActions && (
            <div className="invisible group-hover:visible flex flex-row">
              <Button
                isIconOnly
                variant="light"
                className="w-lg h-lg min-w-lg"
                onPress={() => {
                  navigator?.clipboard?.writeText(children);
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
              <Button
                isIconOnly
                variant="light"
                className="w-lg h-lg min-w-lg"
                onPress={() => {
                  push(
                    `/transfer?to_account=${children}` +
                    (bankCode ? `&to_bank=${bankCode}` : "")
                  );
                }}
              >
                <RiSendPlaneFill
                  size="1.25em"
                  className={cn(
                    "group-hover:text-primary",
                    "group-focus-within:text-primary"
                  )}
                />
              </Button>
            </div>
          )}
        </div>
        {name && (
          <span className="text-sm capitalize text-content6">{name}</span>
        )}
      </div>
    </div>
  );
}
