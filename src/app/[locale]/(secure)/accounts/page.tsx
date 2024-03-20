import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { getTranslations } from "next-intl/server";

import { fetchAccounts } from "@/actions/account";
import { AuthError, processResponse } from "@/lib/utils";
import { AccountListResponse, Account } from "@/lib/data/types";
import { redirect } from "next/navigation";

import Button from "@/components/atom/button";
/**
 * is import api.server correct here? hybrid import?
 */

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
        <div>
          {accounts.types.map((type) => (
            <>
              <h3>{type.name}</h3>
              <ul>
                {type.accounts.map((account) => (
                  <AccountNode account={account} />
                ))}
              </ul>
            </>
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

const AccountNode = ({ account }: { account: Account }) => {
  return (
    <li>
      {account.account_no} {account.account_name}
      <Button>Дансны нэр солих</Button>
      <Button>Хуулга</Button>
    </li>
  );
};
