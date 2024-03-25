import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { getTranslations } from "next-intl/server";

import { fetchAccounts } from "@/actions/account";
import { AuthError, processResponse } from "@/lib/utils";
import { AccountListResponse, Account } from "@/lib/data/types";
import { redirect } from "next/navigation";
import AccountNode from "./node";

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
        
        <div className="max-w-128">
          {accounts.types.map((type) => (
            <div key={type.id} className="bg-blue-300 max-w-200">
              <h3>{type.name}</h3>
              <ul>
                {type.accounts.map((account) => (
                  <AccountNode account={account} />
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

