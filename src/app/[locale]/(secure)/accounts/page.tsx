import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { getTranslations } from "next-intl/server";

import { fetchAccounts } from "@/actions/account";
import { AuthError, processResponse } from "@/lib/utils";
import { AccountListResponse, Account } from "@/lib/data/types";
import { redirect } from "next/navigation";
import ActionDropDown from "./action-dropdown";

import {Select, SelectItem} from "@nextui-org/react";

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

const AccountNode = ({ account }: { account: Account }) => {
  return (
    <li key={account.account_no} className="flex flex-row items-center bg-pink-300">
        <div className="flex-1 flex-col bg-green-300">
          <p className="text-xs">{account.account_name}</p> 
          <p className="text-lg">{account.account_no}</p>
        </div>
        <div className="flex-col basis-1/4 bg-red-200">
          <p>{account.avail_balance}</p> 
          <p>{account.balance}</p>
        </div>
        <ActionDropDown />
    </li>
  );
};
