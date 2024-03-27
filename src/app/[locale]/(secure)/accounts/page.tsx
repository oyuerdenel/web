import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { getTranslations } from "next-intl/server";
import { fetchAccounts } from "@/actions/account";
import { AuthError, processResponse } from "@/lib/utils";
import { AccountListResponse, Account } from "@/lib/data/types";
import { redirect } from "next/navigation";
<<<<<<< HEAD
import AccountNode from "./node";
import { useFormatter } from "next-intl";
=======
import ActionDropDown from "./action-dropdown";

import {Select, SelectItem} from "@nextui-org/react";

/**
 * is import api.server correct here? hybrid import?
 */
>>>>>>> 3272043a45c5e2b27fd0fc910e98da75cd05fe11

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
        <div className="max-w-4xl border border-slate-100 p-5" >
          {accounts.types.map((type) => (
            <div key={type.id} className="">
              <h3>{type.name}</h3>
              <ul>
                {type.accounts.map((account) => (
                  <AccountNodeWrapper account={account}/>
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

const AccountNodeWrapper = ({ account}:{account: Account}) => {

  const format = useFormatter();
  return <AccountNode account={account} balance={`${format.number(account.balance)} ${account.currency}`} availBalance={`${format.number(account.avail_balance)} ${account.currency}`}/>
  
}

