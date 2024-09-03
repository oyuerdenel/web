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
    <div className="w-full min-h-32 ml-sm">
      <TransactionsTable transactionsResponse={recent} />
    </div>
  );
}
