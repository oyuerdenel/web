import { TransactionsByType } from "@/lib/data/types";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Fragment } from "react";
import TransactionRow from "./trans-row";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";

const lodash = require("lodash");

export default function TransactionsBody({
  children,
  skipIntlWrap = false,
}: {
  children: TransactionsByType[];
  skipIntlWrap?: boolean;
}) {
  children.forEach((txn) => {
    txn.date = txn.created_date.substring(0, 10);
  });

  const groupedData: [] = lodash.groupBy(children, "date");

  let TransactionRowTranslated = TransactionRow;
  if (!skipIntlWrap) {
    TransactionRowTranslated = WithTranslationsProvider(TransactionRow, [
      "transfer", "global"
    ]);
  }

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
              <TransactionRowTranslated
                key={txn.trans_id}
                skipIntlWrap={skipIntlWrap}
              >
                {txn}
              </TransactionRowTranslated>
            ))}
          </Fragment>
        )
      )}
    </TableBody>
  );
}
