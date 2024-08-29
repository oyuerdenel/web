import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { getTranslations } from "next-intl/server";
import { fetchAccounts } from "@/actions/account";
import { AuthError, processResponse } from "@/lib/utils";
import { AccountListResponse, Account } from "@/lib/data/types";
import { redirect } from "next/navigation";
import AccountCard from "@/components/page/accounts/account-card";
import { useFormatter } from "next-intl";
import withTranslationsProvider from "@/components/atom/with-translations-provider";
export default async function Page() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const t = await getTranslations("accounts");
  let accounts: AccountListResponse;
  try {
    accounts = processResponse(await fetchAccounts()) as AccountListResponse;
    return (
      <div className="w-[18.75rem]">
        {accounts?.types?.map((type) => (
          <div key={type.id} className="my-sm">
            <h3 className="mb-sm font-bold text-xs uppercase">{type.name}</h3>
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
  const format = useFormatter();
  return (
    <li key={account.account_no}>
      <AccountCardWithTranslations account={account} />
    </li>
  );
};
