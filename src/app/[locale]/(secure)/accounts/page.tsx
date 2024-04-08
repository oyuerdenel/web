import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { getTranslations } from "next-intl/server";
import { fetchAccounts } from "@/actions/account";
import { AuthError, processResponse } from "@/lib/utils";
import { AccountListResponse, Account } from "@/lib/data/types";
import { redirect } from "next/navigation";
import AccountNode from "@/components/atom/account-list";
import { useFormatter } from "next-intl";
import withTranslationsProvider from '@/components/atom/with-translations-provider';
import Toastifiee from "@/components/atom/toastify";
export default async function Page() {
  
  
  const session = await getServerSession(authOptions);
  if (!session) redirect("/");

  const t = await getTranslations("accounts");
  let accounts: AccountListResponse;
  try {
    accounts = processResponse(await fetchAccounts()) as AccountListResponse;
    accounts.types.forEach(console.log);
    return (
      <>
        <h1>{t("accounts")}</h1>
        <div className="max-w-4xl border border-foreground-500 p-5" >
          {accounts.types.map((type) => (
            <div key={type.id} className="">
              <h3>{type.name}</h3>
              <ul>
                {type.accounts.map((account) => (
                  <AccountNodeWrapper
                    key={account.account_no}
                    account={account}
                  />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </>
    );
  } catch (e) {
    if (e instanceof AuthError) {
      redirect("/");
    }
  }
}

const AccountNodeWrapper = ({ account }: { account: Account }) => {
  const AccountNodes = withTranslationsProvider(AccountNode, ["accounts"]);
  const format = useFormatter();
  return (
    <AccountNodes
      account={account}
      balance={`${format.number(account.balance)} ${account.currency}`}
      availBalance={`${format.number(account.avail_balance)} ${
        account.currency
      }`}
    />
  );
};
