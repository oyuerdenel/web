import { getFormatter, getTranslations } from "next-intl/server";
import { LuArrowDownUp, LuTrendingDown, LuTrendingUp } from "react-icons/lu";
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
import BalanceCard from "./total-balance-card";
import { Card, CardBody, CardHeader } from "@heroui/react";
import { Button } from "@/components/ui/button";
import HeaderButton from "@/components/molecules/header-button";
import { LuPlus } from "react-icons/lu";

export default async function AccountsList({}) {
  const t = await getTranslations("accounts");
  const t_global = await getTranslations("global");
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
    <div className=" my-sm w-full">
      <div className="gap-xs px-md">
        <div className="py-sm font-bold">{t_global('greeting')}</div>
        <div className="flex flex-row gap-md py-sm">
          <BalanceCard
            icon={<LuArrowDownUp size="1.25rem" className="group-hover:stroke-success group-hover:[&>*:first-child]:stroke-danger group-hover:[&>*:nth-child(2)]:stroke-danger" />}
            title={t("total-balance")}
          >
            {accounts.total_balance}
          </BalanceCard>
          <BalanceCard
            icon={<LuTrendingUp size="1.25rem" className="group-hover:stroke-success" />}
            title={t("total-payable")}
          >
            {accounts.total_payable}
          </BalanceCard>
          <BalanceCard
            icon={<LuTrendingDown size="1.25rem" className="group-hover:stroke-danger" />}
            title={t("total-difference")}
          >
            {accounts.total_diff}
          </BalanceCard>
        </div>
      </div>
      <div className="flex flex-row gap-xl mt-sm mx-md">
        <AccountListByType listByType={checkin} name={checkin?.name || t("current")} color="primary">
          <TranslationWrapper componentCreateAccount={AccountTypeCheckin} />
        </AccountListByType>
        <AccountListByType listByType={loan} name={loan?.name || t("loan")} color="warning">
          <TranslationWrapper componentCreateAccount={AccountTypeLoan} />
        </AccountListByType>
        <AccountListByType listByType={saving} name={saving?.name || t("saving")} color="danger">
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
  color
}: {
  listByType?: AccountTypeResponse;
  name?: string;
  children?: ReactNode;
  color: string
}) => {
  return (
    <div  className="w-1/3">
      <Card>
        {children}
        <CardBody>
            <ul className="space-y-md">
          {listByType?.accounts
            ?.sort((a, b) => a.order - b.order)
            .map((account) => (
              <AccountListByItem key={account.account_no} account={account} color={color}/>
            ))}
        </ul>
        </CardBody>
      </Card>
    </div>

    // <div className="space-y-md flex-1 py-sm">
    //   <h3 className="font-bold uppercase">{name}</h3>
    //   <ul className="space-y-md">
    //     {listByType?.accounts
    //       ?.sort((a, b) => a.order - b.order)
    //       .map((account) => (
    //         <AccountListByItem key={account.account_no} account={account} />
    //       ))}
    //   </ul>
    //   {children}
    // </div>
  );
};

const AccountListByItem = ({ account, color }: { account: Account, color?: string }) => {
  const AccountCardWithTranslations = withTranslationsProvider(AccountCard, [
    "accounts",
  ]);
  return (
    <li key={account.account_no}>
      <AccountCardWithTranslations account={account} color={color}/>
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
