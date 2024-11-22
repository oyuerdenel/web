import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { getFormatter, getTranslations } from "next-intl/server";
import { fetchAccounts } from "@/actions/account";
import { AuthError, processResponse } from "@/lib/utils";
import { AccountListResponse, Account } from "@/lib/data/types";
import { redirect } from "next/navigation";
import AccountCard from "@/components/page/accounts/account-card";
import withTranslationsProvider from "@/components/atom/with-translations-provider";
import { LuArrowDownUp, LuTrendingUp, LuTrendingDown } from "react-icons/lu";
import RecentTransactions from "@/components/page/accounts/recent-transactions";
import { Suspense } from "react";
import RecentTransactionsSkeleton from "@/components/page/accounts/recent-transactions-skeleton";
import TotalBalanceCard from "@/components/page/accounts/total-balance-card";
import TransfersCard from "@/components/page/accounts/transfers-card";

export default async function Page() {
  const session = await getServerSession(authOptions);

  if (!session) redirect("/login");

  const format = await getFormatter();
  const t = await getTranslations("accounts");
  let accounts: AccountListResponse;
  try {
    accounts = processResponse(await fetchAccounts()) as AccountListResponse;
    return (
      <div className="flex flex-col md:flex-row">
        <div className="mr-sm sm:mr-md">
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
          <div className="w-[18.75rem]">
            {accounts?.types?.map((type) => (
              <div key={type.id} className="my-sm">
                <h3 className="mb-sm font-bold uppercase">{type.name}</h3>
                <ul className="space-y-3">
                  {type.accounts
                    .sort((a, b) => a.order - b.order)
                    .map((account) => (
                      <AccountCardWrapper
                        key={account.account_no}
                        account={account}
                      />
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <Suspense fallback={<RecentTransactionsSkeleton showFrom />}>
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
