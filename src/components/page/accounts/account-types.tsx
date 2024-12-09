"use client";
import {
  LuCopy,
  LuPiggyBank,
} from "react-icons/lu";
import { PiHandCoins } from "react-icons/pi";
import { LiaIdCard } from "react-icons/lia";
import { cn } from "@nextui-org/react";
import { useRouter } from "next/navigation";
import CreateAccountCard from "./account-card-create";
import { useTranslations } from "next-intl";
import { AiOutlineIdcard } from "react-icons/ai";

export function AccountTypeCheckin() {
  const t = useTranslations("accounts");
  var router = useRouter();
  return (
    <CreateAccountCard
      onClick={() => {
        router.replace("https://www.ebogdbank.com/accSall/accSallType");
      }}
      buttonName={t("create-account")}
      title={t("create-account-by-online")}
      description={t("create-account-description")}
      icon={<Icon
        iconItem={AiOutlineIdcard}
      />}
    />
  );
}
export function AccountTypeLoan() {
  const t = useTranslations("accounts");
  var router = useRouter();
  return (
    <CreateAccountCard
      onClick={ () => {
        router.replace("https://www.ebogdbank.com/loanInfo/page");
      }}
      buttonName={t("get-loan")}
      title={t("get-loan-by-online")}
      description={t("get-loan-description")}
      icon={<Icon
        iconItem={PiHandCoins}
      />}
    />
  );
}
export function AccountTypeSaving() { 
  const t = useTranslations("accounts");
  var router = useRouter();
  return (
    <CreateAccountCard
      onClick={() => {
        router.replace("https://www.ebogdbank.com/savings/savingsSallType");
      }}
      buttonName={t("open-saving")}
      title={t("open-saving-by-online")}
      description={t("open-saving-description")}
      icon={<Icon
        iconItem={LuPiggyBank}
      />}
    />
  );
}

const Icon = ({ iconItem : IconComponent }:{ iconItem : any }) => {
  return (
    <IconComponent
      size="4rem"
      strokeWidth={1}
      className={cn(
        "mr-sm",
        "group-hover:text-primary-foreground",
        "group-focus-within:text-primary-foreground"
      )}
    />
  );
}

