import { fetchRecentStatements } from "@/actions/statement";
import { ModifiedStatementResponse } from "@/lib/data/types";
import { BogdError, AuthError, processResponse } from "@/lib/utils";
import { redirect } from "next/navigation";
import RecentTransactionsTable from "./recent-transactions-table";
import { getTranslations } from "next-intl/server";

export default async function RecentTransactions() {
  let recent = undefined;
  try {
    recent = processResponse(await fetchRecentStatements()) as ModifiedStatementResponse;
  } catch (e) {
  }
  const t = await getTranslations("accounts");
  return (
    <div className="mt-xs mx-md">
      <div className="font-bold leading-6">{t('recent-transaction')}</div>
      <RecentTransactionsTable
        showFrom
        transactionsResponse={recent}
      />
    </div>
  );
}
