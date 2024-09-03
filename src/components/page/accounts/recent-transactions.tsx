import { fetchRecentStatements } from "@/actions/statement";
import { ModifiedStatementResponse } from "@/lib/data/types";
import { processResponse } from "@/lib/utils";
import TransactionsTable from "../statement/transactions-table";

const lodash = require("lodash");

export default async function RecentTransactions() {
  const recent = processResponse(
    await fetchRecentStatements()
  ) as ModifiedStatementResponse;
  console.log("recent: ", recent);

  return (
    <div className="bg-content2 rounded w-full min-h-32 ml-sm">
      <TransactionsTable transactionsResponse={recent} />
    </div>
  );
}
