import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { getFormatter, getTranslations } from "next-intl/server";
import { fetchAccounts } from "@/actions/account";
import { AuthError, processResponse } from "@/lib/utils";
import { AccountListResponse, Account, AccountTypeResponse, AccountDetailResponse } from "@/lib/data/types";
import { redirect } from "next/navigation";
import AccountCard from "@/components/page/accounts/account-card";
import withTranslationsProvider from "@/components/atom/with-translations-provider";
import { LuArrowDownUp, LuTrendingUp, LuTrendingDown } from "react-icons/lu";
import RecentTransactions from "@/components/page/accounts/recent-transactions";
import { ReactNode, Suspense } from "react";
import RecentTransactionsSkeleton from "@/components/page/accounts/recent-transactions-skeleton";
import TotalBalanceCard from "@/components/page/accounts/total-balance-card";
import TransfersCard from "@/components/page/accounts/transfers-card";
import CreateAccountCard from "@/components/page/accounts/create-account-card";
import { AccountTypeCheckin, AccountTypeLoan, AccountTypeSaving } from "@/components/page/accounts/account-types";

export default async function Page() {
  const session = await getServerSession(authOptions);

  if (!session) redirect("/login");

  const format = await getFormatter();
  const t = await getTranslations("accounts");
  let accounts: AccountListResponse;

  try {
    accounts = processResponse(await fetchAccounts()) as AccountListResponse;
    const { total_balance: totalBalance } = accounts;
    const checkin = accounts.types.filter((type) => type.name === "Харилцах");
    const loan = accounts.types.filter((type) => type.name === "Зээл");
    const saving = accounts.types.filter((type) => type.name === "Хадгаламж");
    return (
      <div className="flex flex-col md:flex-row">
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
            {checkin?.map((type) => (
              <AccountCCCCC key={type.id} type={type} typeName={type.name}><AccountTypeCheckin/></AccountCCCCC>
            ))}
            {loan?.map((type) => (
              <AccountCCCCC key={type.id} type={type} typeName={type.name}><AccountTypeLoan/></AccountCCCCC>
            ))}
            {saving?.map((type) => (
              <AccountCCCCC key={type.id} type={type} typeName={type.name}><AccountTypeSaving/></AccountCCCCC>
            ))}
          </div>
        </div>
        {/* <Suspense fallback={<RecentTransactionsSkeleton showFrom/>}>
          <RecentTransactions />
        </Suspense> */}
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

const AccountCCCCC = ({ typeName, type, children }: { typeName: String, type: AccountTypeResponse, children:ReactNode }) => {
  return (
    <div className="my-sm">
      <h3 className="mb-sm font-bold uppercase">
        {typeName}
      </h3>
      <ul className="space-y-md">
        {type.accounts.sort((a, b) => a.order - b.order).map((account) => (
          <AccountCardWrapper
            key={account.account_no}
            account={account}
          />
        ))}
      </ul>
      {children}
    </div>
  );
};

const AccountCardWrapper = ({ account }: { account: Account }) => {
  const AccountCardWithTranslations = withTranslationsProvider(AccountCard, [
    "accounts",
  ]);
  return (
    <li key={account.account_no}>
      <AccountCardWithTranslations account={account} />
    </li>
  );
};
