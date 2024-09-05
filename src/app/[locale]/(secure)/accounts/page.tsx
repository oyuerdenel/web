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
import { Card, CardBody, CardHeader, cn } from "@nextui-org/react";
import RecentTransactions from "@/components/page/accounts/recent-transactions";
import { Suspense } from "react";
import StatementSkeleton from "@/components/page/statement/statement-skeleton";
import withSensitivity from "@/components/atom/with-sensitivity";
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
    const { total_balance: totalBalance } = accounts;
    return (
      <div className="flex flex-col md:flex-row">
        <div className="mr-sm sm:mr-md">
          <div className="flex flex-col gap-sm">
            <TotalBalanceCard
              icon={
                <LuArrowDownUp className="group-hover:stroke-success group-hover:[&>*:first-child]:stroke-danger group-hover:[&>*:nth-child(2)]:stroke-danger" />
              }
              title={t("total-balance")}
            >{`${format.number(totalBalance)} MNT`}</TotalBalanceCard>
            <div className="flex flex-row w-[18.75rem] gap-sm">
              <TransfersCard
                icon={<LuTrendingUp className="group-hover:stroke-success" />}
                title={t("month-income")}
              >{`${format.number(totalBalance)} MNT`}</TransfersCard>
              <TransfersCard
                icon={<LuTrendingDown className="group-hover:stroke-danger" />}
                title={t("month-expense")}
              >{`${format.number(totalBalance)} MNT`}</TransfersCard>
            </div>
          </div>
          <div className="w-[18.75rem]">
            {accounts?.types?.map((type) => (
              <div key={type.id} className="my-sm">
                <h3 className="mb-sm font-bold text-xs uppercase">
                  {type.name}
                </h3>
                <ul className="space-y-3">
                  {type.accounts.map((account) => (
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
        <Suspense fallback={<StatementSkeleton />}>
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
