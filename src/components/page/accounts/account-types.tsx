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

export function AccountTypeCheckin() {
  const t = useTranslations("accounts");
  var router = useRouter();
  return (
    <CreateAccountCard
      url="https://www.ebogdbank.com/accSall/accSallType"
      buttonName={t("create-account")}
      title={t("current")}
      icon={<Icon
        iconItem={AiOutlineIdcard}
      />}
      color="primary"
    />
  );
}
export function AccountTypeLoan() {
  const t = useTranslations("accounts");
  var router = useRouter();
  return (
    <CreateAccountCard
      url="https://www.ebogdbank.com/accSall/accSallType"
      buttonName={t("get-loan")}
      title={t("loan")}
      icon={<Icon
        iconItem={PiHandCoins}
      />}
      color="warning"
    />
  );
}
export function AccountTypeSaving() {
  const t = useTranslations("accounts");
  var router = useRouter();
  return (
    <CreateAccountCard
      url="https://www.ebogdbank.com/accSall/accSallType"
      buttonName={t("open-saving")}
      title={t("saving")}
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

