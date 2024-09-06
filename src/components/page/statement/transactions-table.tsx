import { ModifiedStatementResponse } from "@/lib/data/types";
import { Transaction } from "@/lib/data/types";
import { Fragment } from "react";
import { Image } from "@nextui-org/react";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import StatementHeader, { TableWidth } from "./statement-header";
import { getTranslations } from "next-intl/server";
import { useFormatter } from "next-intl";
import Span from "@/components/atom/sensitive-span";
import { SensitivityMoneySpan } from "@/components/atom/money-span";
const lodash = require("lodash");

export default async function TransactionsTable({
  className,
  showFrom = false,
  transactionsResponse,
}: {
  className?: string;
  showFrom?: boolean,
  transactionsResponse: ModifiedStatementResponse;
}) {
  const t = await getTranslations("statement");

  transactionsResponse.groupedData = lodash.groupBy(
    transactionsResponse.transactions,
    "date"
  );

  return (
    <StatementHeader className={className} showFrom={showFrom}>
      <TableBody className="text-xs">
        {transactionsResponse?.transactions?.length > 0 ? (
          <>
            {Object.entries(transactionsResponse.groupedData).map(
              ([date, transactions]: [string, Transaction[]]) => {
                return (
                  <Fragment key={`group-${date}`}>
                    <TableRow className="border-b-1 border-b-content2">
                      <TableCell colSpan={9}>
                        <span className="leading-6">{date}</span>
                      </TableCell>
                    </TableRow>
                    {transactions.map((transaction) => (
                      <TableRow
                        className="border-b-1 border-b-content2"
                        key={transaction.jrno}
                      >
                        <TableCell className={`${TableWidth.time}`}>
                          {transaction.time}
                        </TableCell>
                        <TableCell className={`${TableWidth.logo}`}>
                          <Image
                            alt={transaction.jrno}
                            className="w-6 h-6 object-contain"
                            src={transaction.logo_url}
                          />
                        </TableCell>
                        {showFrom && <TableCell className={`${TableWidth.account_no}`}>
                          {transaction.acc_no}
                        </TableCell>}
                        {showFrom && <TableCell className={`${TableWidth.account_name}`}>
                          {transaction.acc_name}
                        </TableCell>}
                        <TableCell className={`${TableWidth.account_no}`}>
                          {transaction.tofrom_acc_no}
                        </TableCell>
                        <TableCell className={`${TableWidth.account_name}`}>
                          {transaction.tofrom_acc_name}
                        </TableCell>
                        <TableCell
                          className={`${TableWidth.currency} text-center`}
                        >
                          {transaction.currency}
                        </TableCell>
                        <TableCell
                          className={`text-success-600 ${TableWidth.debit} text-right`}
                        >
                          {transaction.debit == 0 ? (
                            "-"
                          ) : (
                            <SensitivityMoneySpan decimal="optional">{transaction.debit}</SensitivityMoneySpan>
                          )}
                        </TableCell>
                        <TableCell
                          className={`text-danger-600 ${TableWidth.credit} text-right`}
                        >
                          {transaction.credit == 0 ? (
                            "-"
                          ) : (
                            <SensitivityMoneySpan decimal="optional">{transaction.credit}</SensitivityMoneySpan>
                          )}
                        </TableCell>
                        <TableCell className={`${TableWidth.description}`}>
                          {transaction.description}
                        </TableCell>
                        <TableCell
                          className={`${TableWidth.balance_after} text-right`}
                        >
                          <SensitivityMoneySpan>{transaction.balance_after}</SensitivityMoneySpan>
                        </TableCell>
                      </TableRow>
                    ))}
                  </Fragment>
                );
              }
            )}
          </>
        ) : (
          <TableRow>
            <TableCell className="h-48 text-center">{t("empty")}</TableCell>
          </TableRow>
        )}
      </TableBody>
    </StatementHeader>
  );
}

const FormatWrapper = ({ value }: { value: number }) => {
  const format = useFormatter();
  return <Span>{`${format.number(value)}`}</Span>;
};
