import { getFormatter, getTranslations } from "next-intl/server";
import TotalBalanceCard from "./total-balance-card";
import { LuArrowDownUp, LuTrendingDown, LuTrendingUp } from "react-icons/lu";
import TransfersCard from "./transfers-card";
import withTranslationsProvider from "@/components/atom/with-translations-provider";
import {
  Account,
  AccountListResponse,
  AccountTypeResponse,
} from "@/lib/data/types";
import { ReactNode } from "react";
import AccountCard from "./account-card";
import { redirect } from "next/navigation";
import { AuthError, processResponse } from "@/lib/utils";
import { fetchAccounts } from "@/actions/account";
import {
  AccountTypeCheckin,
  AccountTypeLoan,
  AccountTypeSaving,
} from "./account-types";

export default async function AccountsList({}) {
  const t = await getTranslations("accounts");

  const format = await getFormatter();
  let accounts: AccountListResponse;
  try {
    accounts = processResponse(await fetchAccounts()) as AccountListResponse;
  } catch (e) {
    if (e instanceof AuthError) {
      redirect("/");
    } else {
      throw e;
    }
  }
  const checkin = accounts?.types?.find((type) => type.id == 20);
  const loan = accounts?.types?.find((type) => type.id == 10);
  const saving = accounts?.types?.find((type) => type.id == 30);
  return (
    <div className="mr-sm sm:mr-md w-full">
      <div className="flex flex-col gap-sm">
        <TotalBalanceCard
          icon={
            <LuArrowDownUp className="group-hover:stroke-success group-hover:[&>*:first-child]:stroke-danger group-hover:[&>*:nth-child(2)]:stroke-danger" />
          }
          title={t("total-balance")}
        >
          {accounts.total_balance}
        </TotalBalanceCard>
        <div className="flex flex-row w-[18.75rem] gap-sm">
          <TransfersCard
            icon={<LuTrendingUp className="group-hover:stroke-success" />}
            title={t("total-payable")}
          >
            {accounts.total_payable}
          </TransfersCard>
          <TransfersCard
            icon={<LuTrendingDown className="group-hover:stroke-danger" />}
            title={t("total-difference")}
          >
            {accounts.total_diff}
          </TransfersCard>
        </div>
      </div>
      <div className="flex flex-row gap-md">
        <AccountListByType
          listByType={checkin}
          name={checkin?.name || t("current")}
        >
          <TranslationWrapper componentCreateAccount={AccountTypeCheckin} />
        </AccountListByType>
        <AccountListByType listByType={loan} name={loan?.name || t("loan")}>
          <TranslationWrapper componentCreateAccount={AccountTypeLoan} />
        </AccountListByType>
        <AccountListByType
          listByType={saving}
          name={saving?.name || t("saving")}
        >
          <TranslationWrapper componentCreateAccount={AccountTypeSaving} />
        </AccountListByType>
      </div>
    </div>
  );
}

const AccountListByType = ({
  listByType,
  name,
  children,
}: {
  listByType?: AccountTypeResponse;
  name?: string;
  children?: ReactNode;
}) => {
  return (
    <div className="space-y-md flex-1">
      <h3 className="font-bold uppercase">{name}</h3>
      <ul className="space-y-md">
        {listByType?.accounts
          ?.sort((a, b) => a.order - b.order)
          .map((account) => (
            <AccountListByItem key={account.account_no} account={account} />
          ))}
      </ul>
      {children}
    </div>
  );
};

const AccountListByItem = ({ account }: { account: Account }) => {
  const AccountCardWithTranslations = withTranslationsProvider(AccountCard, [
    "accounts",
  ]);
  return (
    <li key={account.account_no}>
      <AccountCardWithTranslations account={account} />
    </li>
  );
};
const TranslationWrapper = ({
  componentCreateAccount,
}: {
  componentCreateAccount: any;
}) => {
  const AccountByTypeTranslations = withTranslationsProvider(
    componentCreateAccount,
    ["accounts"]
  );
  return <AccountByTypeTranslations />;
};
