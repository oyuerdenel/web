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
    <div className="min-h-32 max-w-[77.625rem] ml-sm overflow-x-auto whitespace-nowrap flex shrink-0 flex-1 border rounded border-content3">
      <TransactionsTable showFrom transactionsResponse={recent} className="w-[77.5rem] min-w-[77.5rem]"/>
    </div>
  );
}
