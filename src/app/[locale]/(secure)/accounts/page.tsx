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
import { ReactNode, Suspense } from "react";
import TotalBalanceCard from "@/components/page/accounts/total-balance-card";
import TransfersCard from "@/components/page/accounts/transfers-card";
import { AccountTypeCheckin, AccountTypeLoan, AccountTypeSaving } from "@/components/page/accounts/account-types";
import { useLocale } from "next-intl";

export default async function Page() {
  const session = await getServerSession(authOptions);

  if (!session) redirect("/login");

  const format = await getFormatter();
  const t = await getTranslations("accounts");
  let accounts: AccountListResponse;
  try {
    accounts = processResponse(await fetchAccounts()) as AccountListResponse;
    const checkin = accounts?.types?.find((type) => type.name === t('current')) || {
      name: t('current'),
      accounts: [],
      order: 0,
      id: 0,
      color_code: "",
    };
    const loan = accounts?.types?.find((type) => type.name === t('loan')) || {
      name: t('loan'),
      accounts: [],
      order: 0,
      id: 0,
      color_code: "",
    };
    const saving = accounts?.types?.find((type) => type.name === t('saving')) || {
      name: t('saving'),
      accounts: [],
      order: 0,
      id: 0,
      color_code: "",
    };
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
            {checkin&&(<AccountWrapperByType listByType={checkin} name={checkin.name}><AccountTypeCheckinWrapper/></AccountWrapperByType>)}
            {loan&&(<AccountWrapperByType listByType={loan} name={loan.name}><AccountTypeLoanWrapper/></AccountWrapperByType>)}
            {saving&&(<AccountWrapperByType listByType={saving} name={saving.name}><AccountTypeSavingWrapper/></AccountWrapperByType>)}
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

const AccountWrapperByType = ({ listByType, name, children }: { listByType: AccountTypeResponse, name?:String, children?:ReactNode }) => {
  return (
    <div className="space-y-md">
      <h3 className="font-bold uppercase">
        {name}
      </h3>
      <ul className="space-y-md">
        {listByType?.accounts?.sort((a, b) => a.order - b.order).map((account) => (
          <AccountWrapperByItem
            key={account.account_no}
            account={account}
          />
        ))}
      </ul>
      {children}
    </div>
  );
};

const AccountWrapperByItem = ({ account }: { account: Account }) => {
  const AccountCardWithTranslations = withTranslationsProvider(AccountCard, [
    "accounts",
  ]);
  return (
    <li key={account.account_no}>
      <AccountCardWithTranslations account={account} />
    </li>
  );
};

const AccountTypeCheckinWrapper = () => {
  const AccountTypeCheckinWithTranslations = withTranslationsProvider(AccountTypeCheckin, [
    "accounts",
  ]);
  return (
    <AccountTypeCheckinWithTranslations/>
  );
};
const AccountTypeLoanWrapper = () => {
  const AccountTypeLoanWithTranslations = withTranslationsProvider(AccountTypeLoan, [
    "accounts",
  ]);
  return (
    <AccountTypeLoanWithTranslations/>
  );
};

const AccountTypeSavingWrapper = () => {
  const AccountTypeSavingWithTranslations = withTranslationsProvider(AccountTypeSaving, [
    "accounts",
  ]);
  return (
    <AccountTypeSavingWithTranslations/>
  );
};


