import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { CancelButton, Select, Input } from "@/components/atom";
import { SelectItem } from "@nextui-org/react";
import ResetButton from "./reset-button";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { fetchAccounts } from "@/actions/account";
import { fetchBanks } from "@/actions/public";
import { AuthError, processResponse } from "@/lib/utils";
import {
  Account,
  AccountListResponse,
  AccountTypeResponse,
  Bank,
} from "@/lib/data/types";
import TransactionForm from "@/components/page/transaction/form";
import AccountSelect from "@/components/page/transaction/account-select";
import { BogdResponse } from "@/type";
import BankSelect from "@/components/page/transaction/bank-select";

export default async function Page() {
  const session = await getServerSession(authOptions);
  // const t = useTranslations("transaction");
  const t = await getTranslations("transaction");

  if (!session) redirect("/?callbackUrl=/transaction");

  return (
    <div>
      <ul>
        {session.roles.map((role) => (
          <li key={`role_${role}`}>{role}</li>
        ))}
      </ul>
      <TransactionForm
        translactions={{
          "select-account": t("select-account"),
          "receivers-account": t("receivers-account"),
          "receivers-account-name": t("receivers-account-name"),
          amount: t("amount"),
          "choose-bank": t("choose-bank"),
        }}
      />
    </div>
  );
}
