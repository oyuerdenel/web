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
    <div className="min-h-32 ml-sm self-stretch overflow-x-scroll flex shrink-0 flex-1 border rounded border-content3">
      <TransactionsTable transactionsResponse={recent} />
    </div>
  );
}
