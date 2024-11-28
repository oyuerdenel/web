"use client";
import {
  LuCopy,
  LuPiggyBank,
  LuHand,
} from "react-icons/lu";
import {
  cn,
} from "@nextui-org/react";
import { useRouter } from "next/navigation";
import CreateAccountCard from "./account-card-create";
import { useTranslations } from "next-intl";
import { getComponentForName } from "@/components/svg";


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
      icon={<LuCopy
        size="3rem"
        strokeWidth={1.5}
        className={cn(
          "mr-sm",
          "group-hover:text-primary-foreground",
          "group-focus-within:text-primary-foreground"
        )}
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
      icon={<LuHand
        size="3rem"
        strokeWidth={1.5}
        className={cn(
          "mr-sm",
          "group-hover:text-primary-foreground",
          "group-focus-within:text-primary-foreground"
        )}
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
      icon={<Icon iconName="accounts"/>}
    />
  );
}

const Icon = ({ iconName }:{ iconName:string }) => {
  const ItemIcon = getComponentForName(iconName);
  return (!!ItemIcon &&
    <ItemIcon
        size="3rem"
        strokeWidth={1.5} 
        className={cn(
          "mr-sm",
          "group-hover:text-primary-foreground",
          "group-focus-within:text-primary-foreground"
        )}
      />
  );
}
