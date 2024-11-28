import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { getFormatter, getTranslations } from "next-intl/server";
import { fetchAccounts } from "@/actions/account";
import { AuthError, processResponse } from "@/lib/utils";
import { AccountListResponse, Account, AccountTypeResponse } from "@/lib/data/types";
import { redirect } from "next/navigation";
import AccountCard from "@/components/page/accounts/account-card";
import withTranslationsProvider from "@/components/atom/with-translations-provider";
import { LuArrowDownUp, LuTrendingUp, LuTrendingDown } from "react-icons/lu";
import React, { Component, ReactElement, ReactNode, Suspense } from "react";
import TotalBalanceCard from "@/components/page/accounts/total-balance-card";
import TransfersCard from "@/components/page/accounts/transfers-card";
import { AccountTypeCheckin, AccountTypeLoan, AccountTypeSaving } from "@/components/page/accounts/account-types";
import RecentTransactions from "@/components/page/accounts/recent-transactions";
import RecentTransactionsSkeleton from "@/components/page/accounts/recent-transactions-skeleton";

export default async function Page() {
  const session = await getServerSession(authOptions);

  if (!session) redirect("/login");

  const format = await getFormatter();
  const t = await getTranslations("accounts");
  let accounts: AccountListResponse;
  try {
    accounts = processResponse(await fetchAccounts()) as AccountListResponse;
    const checkin = accounts?.types?.find((type) => type.id == 20 )
    const loan = accounts?.types?.find((type) => type.id == 10 )
    const saving = accounts?.types?.find((type) => type.id == 30 )
    return (
      <div className="flex flex-col">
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
          <div className="grid grid-cols-3 gap-x-xl">
            {<AccountListByType listByType={checkin} name={checkin?.name || t('current')}><TranslationWrapper componentCreateAccount={AccountTypeCheckin}/></AccountListByType>}
            {<AccountListByType listByType={loan} name={loan?.name || t('loan')}><TranslationWrapper componentCreateAccount={AccountTypeLoan}/></AccountListByType>}
            {<AccountListByType listByType={saving} name={saving?.name || t('saving')}><TranslationWrapper componentCreateAccount={AccountTypeSaving}/></AccountListByType>}
          </div>
        </div>
        <Suspense fallback={<RecentTransactionsSkeleton showFrom/>}>
          <RecentTransactions />
        </Suspense>
      </div>
    );
  } catch (e) {
    if (e instanceof AuthError) {
      redirect("/");
    } else {
      throw e;
    }
  }
}

const AccountListByType = ({ listByType, name, children }: { listByType?: AccountTypeResponse, name?:String, children?:ReactNode }) => {
  return (
    <div className="space-y-md">
      <h3 className="font-bold uppercase">
        {name}
      </h3>
      <ul className="space-y-md">
        {listByType?.accounts?.sort((a, b) => a.order - b.order).map((account) => (
          <AccountListByItem
            key={account.account_no}
            account={account}
          />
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
const TranslationWrapper  = ({ componentCreateAccount } : { componentCreateAccount: any })  => {
  const AccountByTypeTranslations = withTranslationsProvider(componentCreateAccount, [
    "accounts",
  ]);
  return (
    <AccountByTypeTranslations/>
  );
}

