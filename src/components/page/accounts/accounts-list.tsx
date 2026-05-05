import { getTranslations } from "next-intl/server";
import { LuArrowDownUp, LuTrendingDown, LuTrendingUp } from "react-icons/lu";
import withTranslationsProvider from "@/components/atom/with-translations-provider";
import {
  Account,
  AccountListResponse,
  AccountTypeResponse,
} from "@/lib/data/types";
import { ReactNode } from "react";
import AccountCard, { ColorType } from "./account-card";
import { redirect } from "next/navigation";
import { AuthError, processResponse } from "@/lib/utils";
import { fetchAccounts } from "@/actions/account";
import {
  AccountTypeCheckin,
  AccountTypeLoan,
  AccountTypeSaving,
} from "./account-types";
import BalanceCard from "./total-balance-card";
import { Card, CardBody, CardHeader } from "@heroui/react";
import { getServerSession } from "next-auth";

const AccountTypes = {
  CHECKING: 20,
  LOAN: 10,
  SAVING: 30,
};

export default async function AccountsList({ }) {
  let accounts: AccountListResponse | undefined = undefined;
  try {
    accounts = processResponse(await fetchAccounts()) as AccountListResponse;
  } catch (e) {
    if (e instanceof AuthError) {
      redirect("/login");
    }
  }
  const t = await getTranslations("accounts");
  const t_global = await getTranslations("global");
  const session = await getServerSession();

  const accountsChecking = accounts?.types?.find((type) => type.id == AccountTypes.CHECKING);
  const accountsLoan = accounts?.types?.find((type) => type.id == AccountTypes.LOAN);
  const accountsSaving = accounts?.types?.find((type) => type.id == AccountTypes.SAVING);
  const user = session?.user;

  return (
    <div className="-m-sm sm:-m-md p-md w-full">
      <div className="gap-xs px-md">
        <div className="py-sm font-bold">{user?.name} {t_global('welcome')}</div>
        <div className="flex flex-col lg:flex-row gap-xl py-sm">
          <BalanceCard
            icon={<LuArrowDownUp size="1.25rem" className="text-primary" />}
            title={t("total-balance")}
          >
            {accounts?.total_balance ?? 0}
          </BalanceCard>
          <BalanceCard
            icon={<LuTrendingUp size="1.25rem" className="text-primary" />}
            title={t("total-payable")}
          >
            {accounts?.total_payable ?? 0}
          </BalanceCard>
          <BalanceCard
            icon={<LuTrendingDown size="1.25rem" className="text-primary" />}
            title={t("total-difference")}
          >
            {accounts?.total_diff ?? 0}
          </BalanceCard>
        </div>
      </div>
      <div className="flex flex-col xl:flex-row gap-xl mt-sm mx-md">
        <AccountListByType listByType={accountsChecking} color="primary">
          <TranslationWrapper componentCreateAccount={AccountTypeCheckin} name={accountsChecking?.name || t("current")} />
        </AccountListByType>
        <AccountListByType listByType={accountsLoan} color="warning">
          <TranslationWrapper componentCreateAccount={AccountTypeLoan} name={accountsLoan?.name || t("loan")} />
        </AccountListByType>
        <AccountListByType listByType={accountsSaving} color="tertiary">
          <TranslationWrapper componentCreateAccount={AccountTypeSaving} name={accountsSaving?.name || t("saving")} />
        </AccountListByType>
      </div>
    </div>
  );
}

const AccountListByType = ({
  listByType,
  children,
  color
}: {
  listByType?: AccountTypeResponse;
  children?: ReactNode;
  color: ColorType
}) => {

  const AccountCardWithTranslations = withTranslationsProvider(AccountCard, [
    "accounts", "global"
  ]);

  return (
    <div className="xl:w-1/3">
      <Card>
        {children}
        <CardBody>
          <ul className="space-y-md">
            {
              listByType?.accounts?.sort((a, b) => a.order - b.order)
                .map((account) => (
                  <li key={account.account_no}>
                    <AccountCardWithTranslations account={account} color={color} />
                  </li>
                )
                )
            }
          </ul>
        </CardBody>
      </Card>
    </div>
  );
};

const TranslationWrapper = ({
  componentCreateAccount: Component,
  name
}: {
  componentCreateAccount: React.ComponentType<{ name: string }>;
  name: string;
}) => {
  const AccountByTypeTranslations = withTranslationsProvider(
    Component,
    ["accounts"]
  );
  return <AccountByTypeTranslations name={name} />
};
