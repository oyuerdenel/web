import { TransactionsByType } from "@/lib/data/types";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Fragment, useEffect, useMemo } from "react";
import TransactionRow from "./trans-row";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import { getUnixTime } from "date-fns";
import TableEmpty from "@/components/atom/table-empty";

const lodash = require("lodash");

export default function TransactionsBody({
  children,
  isVerify = false,
  skipIntlWrap = false,
  handleApproveButton = (txn: TransactionsByType) => { },
  handleCancelButton = (txn: TransactionsByType) => { },
  handleProcessButton = (txn: TransactionsByType) => { },
}: {
  children: TransactionsByType[];
  isVerify?: boolean;
  skipIntlWrap?: boolean;
  handleApproveButton?: (txn: TransactionsByType) => void;
  handleCancelButton?: (txn: TransactionsByType) => void;
  handleProcessButton?: (txn: TransactionsByType) => void;
}) {

  const processedChildren = useMemo(() => {
    const processed = children.map((txn) => {
      const date =
        txn.completed_date ||
        txn.approved_date_2 ||
        txn.approved_date_1 ||
        txn.created_date ||
        "";
      return {
        ...txn,
        date: date.substring(0, 10),
      };
    });

    return processed.sort(
      (a: TransactionsByType, b: TransactionsByType) =>
        getUnixTime(b.date as string) - getUnixTime(a.date as string)
    );
  }, [children]);

  const groupedData: [] = useMemo(() => lodash.groupBy(processedChildren, "date"), [processedChildren]);

  let TransactionRowTranslated: React.ComponentType<any> = TransactionRow;
  if (!skipIntlWrap) {
    TransactionRowTranslated = WithTranslationsProvider(TransactionRow, [
      "transfer",
      "global",
    ]);
  }

  return (
    <TableBody>
      {
        Object.entries(groupedData).length > 0
          ?
          (Object.entries(groupedData).map(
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
                    isVerify={isVerify}
                    handleApproveButton={handleApproveButton}
                    handleCancelButton={handleCancelButton}
                    handleProcessButton={handleProcessButton}>
                    {txn}
                  </TransactionRowTranslated>
                ))}
              </Fragment>
            )
          ))
          :
          <TableEmpty />
      }
    </TableBody>
  );
}
