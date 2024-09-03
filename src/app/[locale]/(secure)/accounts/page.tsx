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
            <Card
              isHoverable
              className="group w-[18.75rem] bg-content2 p-md"
              shadow="none"
              classNames={{
                base: cn(
                  "border-b-1 border-b-content3",
                  "data-[hover=true]:!border-transparent",
                  "data-[hover=true]:!border-b-primary"
                ),
              }}
            >
              <CardHeader className="uppercase text-xs p-0 font-bold">
                {t("total-balance")}
              </CardHeader>
              <CardBody className="flex flex-row items-center p-0 gap-sm">
                <LuArrowDownUp className="group-hover:stroke-success group-hover:[&>*:first-child]:stroke-danger group-hover:[&>*:nth-child(2)]:stroke-danger" />
                <span className="text-base font-semibold">{`${format.number(
                  totalBalance
                )} MNT`}</span>
              </CardBody>
            </Card>
            <div className="flex flex-row w-[18.75rem] gap-sm">
              <Card
                isHoverable
                shadow="none"
                className="group bg-content2 p-sm"
                classNames={{
                  base: cn(
                    "flex-grow border-b-1 border-b-content3",
                    "data-[hover=true]:!border-transparent",
                    "data-[hover=true]:!border-b-primary"
                  ),
                }}
              >
                <CardHeader className="text-xs p-0">
                  {t("month-income")}
                </CardHeader>
                <CardBody className="flex flex-row items-center p-0 gap-xs">
                  <LuTrendingUp className="group-hover:stroke-success" />
                  <span className="text-xs">{`${format.number(
                    totalBalance
                  )} MNT`}</span>
                </CardBody>
              </Card>
              <Card
                isHoverable
                shadow="none"
                className="group bg-content2 p-sm"
                classNames={{
                  base: cn(
                    "flex-grow border-b-1 border-b-content3",
                    "data-[hover=true]:!border-transparent",
                    "data-[hover=true]:!border-b-primary"
                  ),
                }}
              >
                <CardHeader className="text-xs p-0">
                  {t("month-expense")}
                </CardHeader>
                <CardBody className="flex flex-row items-center p-0 gap-xs">
                  <LuTrendingDown className="group-hover:stroke-danger" />
                  <span className="text-xs">{`${format.number(
                    totalBalance
                  )} MNT`}</span>
                </CardBody>
              </Card>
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
