"use client";
import { cn, Image, Button } from "@heroui/react";
import { LuCopy } from "react-icons/lu";
import { RiSendPlaneFill } from "react-icons/ri";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import React, { ReactNode } from "react";
import { confirmIban, formatIban } from "@/lib/utils";
import IbanSpan from "../atom/iban-span";

export default function AccountData({
  children,
  name,
  icon,
  bank,
  bankCode,
  currency,
  className = "",
  disableActions = false,
  reversed = false,
  switched = false
}: {
  children: string;
  name?: string | null;
  icon?: string | ReactNode;
  bank?: string;
  bankCode?: string;
  currency?: string;
  className?: string;
  disableActions?: boolean;
  reversed?: boolean;
  switched?: boolean;
}) {
  const t = useTranslations("global");
  const { push } = useRouter();

  var accountNo: ReactNode | string = children;
  var isIban = false;
  if (confirmIban(children)) {
    isIban = true;
    accountNo = <IbanSpan>{children}</IbanSpan>;
    if(currency) {
      accountNo = <>{accountNo} <span className="uppercase">{currency}</span></>;
    }
  } else {
    accountNo = accountNo + (currency ? " " + currency.toUpperCase() : "");
  }

  const handleCopy = () => {
    navigator?.clipboard?.writeText(children);
    toast.info(`${children} ${t("copied")}`);
  };

  const handlePressTransfer = () => {
    push(
      `/transfer?to_account=${children}` +
      (bankCode ? `&to_bank=${bankCode}` : "")
    );
  };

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
        {reversed && name && (
          <span className={`text-sm capitalize text-content6`}>{switched ? accountNo : name}</span>
        )}
        <div className="group flex flex-row items-center gap-1">
          <span className={`whitespace-nowrap ${className ? className : ""}`}>{switched ? name : accountNo}</span>
          {!disableActions && isIban && (
            <div className="invisible group-hover:visible flex flex-row">
              <Button
                isIconOnly
                variant="light"
                className="w-lg h-lg min-w-lg"
                onPress={handleCopy}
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
                onPress={handlePressTransfer}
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
        {!reversed && name && (
          <span className="text-sm capitalize text-content6">{switched ? accountNo : name}</span>
        )}
      </div>
    </div>
  );
}
