"use client";
import { Button } from "@/components/atom";
import withSensitivity from "@/components/atom/with-sensitivity";
import { Account } from "@/lib/data/types";
import AccountDropDown from "@/components/molecules/account-dropdown";
import { useTranslations } from "next-intl";

export default function AccountNode({ account, balance, availBalance }: { account: Account, balance: string, availBalance: string }) {
  const t = useTranslations("accounts");
  const Span = withSensitivity((props: any) => <span {...props} />);
  return (
    <li
      key={account.account_no}
      className="flex flex-row items-center content-center px-5 py-3"
    >
      <div className="flex-1 flex-col">
        <span className="text-xs block">{account.account_name}</span>
        <span className="text-s block font-normal">{account.account_no}</span>
      </div>
      <div className="basis-1/3 flex-col pr-5">
        <p className="flex justify-between items-center">
          <span className="text-xs">{t("available")}</span>
          <Span className="text-m text-inherit font-medium whitespace-nowrap">
            {availBalance}
          </Span>
        </p>
        <p className="flex justify-between items-center text-xs">
          <span className="">{t("balance")}</span>
          <Span className="whitespace-nowrap">{balance}</Span>
        </p>
      </div>
      <AccountDropDown account={account} />
    </li>
  );
}
