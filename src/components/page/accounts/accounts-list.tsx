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

export default async function AccountsList({ }) {
  const t = await getTranslations("accounts");
  const t_global = await getTranslations("global");
  let accounts: AccountListResponse | undefined = undefined;
  try {
    accounts = processResponse(await fetchAccounts()) as AccountListResponse;
  } catch (e) {
    if (e instanceof AuthError) {
      redirect("/");
    }
  }
  const checkin = accounts?.types?.find((type) => type.id == 20);
  const loan = accounts?.types?.find((type) => type.id == 10);
  const saving = accounts?.types?.find((type) => type.id == 30);

  const session = await getServerSession();
  console.log("accessToken::::::::",session?.user.remoteAccessToken)
  const user = session?.user
  return (
    <div className="-m-sm sm:-m-md p-md w-full">
      <div className="gap-xs px-md">
        <div className="py-sm font-bold">{user?.name} {t_global('welcome')}</div>
        <div className="flex flex-col md:flex-row gap-xl py-sm">
          <BalanceCard
            icon={<LuArrowDownUp size="1.25rem" className="text-primary"/>}
            title={t("total-balance")}
          >
            {accounts?.total_balance ?? 0}
          </BalanceCard>
          <BalanceCard
            icon={<LuTrendingUp size="1.25rem" className="text-primary"/>}
            title={t("total-payable")}
          >
            {accounts?.total_payable ?? 0}
          </BalanceCard>
          <BalanceCard
            icon={<LuTrendingDown size="1.25rem" className="text-primary"/>}
            title={t("total-difference")}
          >
            {accounts?.total_diff ?? 0}
          </BalanceCard>
        </div>
      </div>
      <div className="flex flex-col md:flex-row gap-xl mt-sm mx-md">
        <AccountListByType listByType={checkin} color="primary">
          <TranslationWrapper componentCreateAccount={AccountTypeCheckin} name={checkin?.name || t("current")}/>
        </AccountListByType>
        <AccountListByType listByType={loan} color="warning">
          <TranslationWrapper componentCreateAccount={AccountTypeLoan} name={loan?.name || t("loan")} />
        </AccountListByType>
        <AccountListByType listByType={saving} color="tertiary">
          <TranslationWrapper componentCreateAccount={AccountTypeSaving} name={saving?.name || t("saving")} />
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
  return (
    <div className="md:w-1/3">
      <Card>
        {children}
        <CardBody>
          <ul className="space-y-md">
          {
            listByType?.accounts?.sort((a, b) => a.order - b.order)
              .map((account) => (
                <AccountListByItem key={account.account_no} account={account} color={color}/>
              )
            )
          }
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

const AccountListByItem = ({ account, color }: { account: Account, color?: ColorType}) => {
  const AccountCardWithTranslations = withTranslationsProvider(AccountCard, [
    "accounts","global"
  ]);
  return (
    <li key={account.account_no}>
      <AccountCardWithTranslations account={account} color={color}/>
    </li>
  );
};
const TranslationWrapper = ({
  componentCreateAccount : Component,
  name
}: {
  componentCreateAccount : React.ComponentType<{ name: string }>;
  name: string;
}) => {
  const AccountByTypeTranslations = withTranslationsProvider(
    Component,
    ["accounts"]
  );
  return <AccountByTypeTranslations name={name}/>
};
