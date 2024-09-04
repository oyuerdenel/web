import { fetchRecentStatements } from "@/actions/statement";
import { ModifiedStatementResponse } from "@/lib/data/types";
import { processResponse } from "@/lib/utils";
import TransactionsTable from "../statement/transactions-table";

const lodash = require("lodash");

export default async function RecentTransactions() {
  const recent = processResponse(
    await fetchRecentStatements()
  ) as ModifiedStatementResponse;

  return (
    <div className="min-h-32 max-w-[65.625rem] ml-sm overflow-x-auto whitespace-nowrap flex shrink-0 flex-1 border rounded border-content3">
      <TransactionsTable transactionsResponse={recent} className="w-[65.5rem] min-w-[65.5rem]"/>
    </div>
  );
}
