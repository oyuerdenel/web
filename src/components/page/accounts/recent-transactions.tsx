import { fetchRecentStatements } from "@/actions/statement";
import { ModifiedStatementResponse } from "@/lib/data/types";
import { processResponse } from "@/lib/utils";
import RecentTransactionsTable from "./recent-transactions-table";
import { getTranslations } from "next-intl/server";

const lodash = require("lodash");

export default async function RecentTransactions() {
  const recent = processResponse(
    await fetchRecentStatements()
  ) as ModifiedStatementResponse;
  const t = await getTranslations("accounts");
  return (
    <div className="mt-xs mx-md">
      <div className="font-bold leading-6">{t('recent-transaction')}</div>
      <RecentTransactionsTable
        showFrom
        transactionsResponse={recent}
        className="w-[77.5rem] min-w-[77.5rem]"
      />
    </div>
  );
}
