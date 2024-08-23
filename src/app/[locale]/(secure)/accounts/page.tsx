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
  if (!session) redirect("/");

  const t = await getTranslations("accounts");
  let accounts: AccountListResponse;
  try {
    accounts = processResponse(await fetchAccounts()) as AccountListResponse;
    console.log("accounts", accounts);
    return (
      <>
        <h1>{t("accounts")}</h1>
        <div className="max-w-4xl border border-foreground-300 p-5">
          {accounts?.types?.map((type) => (
            <div key={type.id} className="">
              <h3>{type.name}</h3>
              <ul>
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
      </>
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
    <li
      key={account.account_no}
    >
      <AccountCardWithTranslations
        account={account}
      />
    </li>
  );
};
