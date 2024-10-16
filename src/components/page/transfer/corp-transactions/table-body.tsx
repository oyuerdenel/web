import { TransactionsByType } from "@/lib/data/types";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Fragment } from "react";
import TransactionRow from "./trans-row";

const lodash = require("lodash");

export default function TransactionsBody({
  children,
}: {
  children: TransactionsByType[];
}) {
  children.forEach((txn) => {
    txn.date = txn.created_date.substring(0, 10);
  });

  const groupedData: [] = lodash.groupBy(children, "date");

  return (
    <TableBody>
      {Object.entries(groupedData).map(
        ([date, transactions]: [string, TransactionsByType[]]) => (
          <Fragment key={`group-${date}`}>
            <TableRow className="border-b-1 border-b-content2">
              <TableCell colSpan={5} className="px-md">
                <span className="leading-6">{date}</span>
              </TableCell>
            </TableRow>
            {transactions.map((txn) => (
              <TransactionRow key={txn.trans_id}>{txn}</TransactionRow>
            ))}
          </Fragment>
        )
      )}
    </TableBody>
  );
}
