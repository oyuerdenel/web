"use client";
import {
  LuCopy,
  LuPiggyBank,
} from "react-icons/lu";
import { PiHandCoins } from "react-icons/pi";
import { useRouter } from "next/navigation";
import CreateAccountCard from "./account-card-create";
import { useTranslations } from "next-intl";
import { AiOutlineIdcard } from "react-icons/ai";

export function AccountTypeCheckin({ name } : { name:string }) {
  const t = useTranslations("accounts");
  return (
    <CreateAccountCard
      url="https://www.ebogdbank.com/accSall/accSallType"
      buttonName={t("create-account")}
      title={name || t("current")}
      icon={<Icon
        iconItem={AiOutlineIdcard}
      />}
      color="primary"
    />
  );
}
export function AccountTypeLoan({ name } : { name:string }) {
  const t = useTranslations("accounts");
  return (
    <CreateAccountCard
      url="https://www.ebogdbank.com/accSall/accSallType"
      buttonName={t("get-loan")}
      title={name || t("loan")}
      icon={<Icon
        iconItem={PiHandCoins}
      />}
      color="warning"
    />
  );
}
export function AccountTypeSaving({ name } : { name:string }) {
  const t = useTranslations("accounts");
  return (
    <CreateAccountCard
      url="https://www.ebogdbank.com/accSall/accSallType"
      buttonName={t("open-saving")}
      title={name || t("saving")}
      icon={<Icon
        iconItem={LuPiggyBank}
      />}
      color="tertiary"
    />
  );
}

const Icon = ({ iconItem : IconComponent }:{ iconItem : any }) => {
  return (
    <IconComponent
      size="1.5rem"
      strokeWidth={2}
    />
  );
}

