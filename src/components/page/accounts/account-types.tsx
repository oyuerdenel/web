"use client";
import {
  LuBarChart3,
  LuCopy,
  LuFileText,
  LuPencil,
  LuSend,
} from "react-icons/lu";
import { useRouter } from "next/navigation";
import CreateAccountCard from "./account-card-create";
import { useTranslations } from "next-intl";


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
    />
  );
}

