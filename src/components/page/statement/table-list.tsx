import { fetchStatements } from "@/actions/statement";
import {
  StatementRequestBody,
  StatementResponse,
  Transaction,
} from "@/lib/data/types";
import { AuthError } from "@/lib/utils";
import { processResponse } from "@/lib/utils";
import { redirect } from "next/navigation";
import { Fragment } from "react";
import { Image } from "@nextui-org/react";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { useFormatter } from "next-intl";
import StatementHeader, { TableWidth } from "./statement-table";
import Span from "@/components/atom/sensitive-span";
import { getTranslations } from "next-intl/server";
import FilterInput from "./search";
import { Input } from "@nextui-org/react";
import { Button } from "@nextui-org/react";
type ModifiedStatementResponse = StatementResponse & {
  groupedData: [];
  filter: [];
};
export default function TableList({
  statement_list,
}: {
  statement_list: ModifiedStatementResponse;
}) {
  return (
    <>
      {
        <StatementHeader>
          <TableBody>
            {statement_list?.transactions?.length > 0 ? (
              <>
                {Object.entries(statement_list.groupedData).map(
                  ([tofrom_acc_no, transactions]: [string, Transaction[]]) => {
                    return (
                      <Fragment key={`group-${tofrom_acc_no}`}>
                        <TableRow className="border-b-1 border-b-foreground-200">
                          <TableCell>
                            <span className="leading-6">{tofrom_acc_no}</span>
                          </TableCell>
                        </TableRow>
                        {transactions.map((transaction) => (
                          <TableRow
                            className="flex border-b-1 border-b-foreground-200"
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
                            <TableCell className={`${TableWidth.account_no}`}>
                              {transaction.tofrom_acc_no}
                            </TableCell>
                            <TableCell className={`${TableWidth.account_name}`}>
                              {transaction.terminal_name}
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
                                <FormatWrapper value={transaction.debit} />
                              )}
                            </TableCell>
                            <TableCell
                              className={`text-danger-600 ${TableWidth.credit} text-right`}
                            >
                              {transaction.credit == 0 ? (
                                "-"
                              ) : (
                                <FormatWrapper value={transaction.credit} />
                              )}
                            </TableCell>
                            <TableCell className={`${TableWidth.description}`}>
                              {transaction.description}
                            </TableCell>
                            <TableCell
                              className={`${TableWidth.balance_after} text-right`}
                            >
                              <FormatWrapper
                                value={transaction.balance_after}
                              />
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
      }
    </>
  );
}
const FormatWrapper = ({ value }: { value: number }) => {
  const format = useFormatter();
  return <Span>{`${format.number(value)}`}</Span>;
};
