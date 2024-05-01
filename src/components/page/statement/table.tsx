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
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableRow,
} from "@/components/ui/table";
import { useFormatter } from "next-intl";
import StatementTableHeader from "./table-header";
import { TableWidth } from "./table-header";
import Span from "@/components/atom/sensitive-span";
import { useTransition } from "react";
import { getTranslations } from "next-intl/server";
const lodash = require("lodash");

type ModifiedStatementResponse = StatementResponse & { groupedData: [] };
const initialValues: StatementRequestBody = {
  account_no: "",
  start_date: new Date(Date.now()).toISOString().substring(0, 10),
  end_date: new Date(Date.now()).toISOString().substring(0, 10),
  page: 1,
  page_size: 25,
  total_page: 1,
};
export default async function StatementTable({
  searchParams,
  onFetchedData = () => {},
}: {
  searchParams: StatementRequestBody;
  onFetchedData?: (totalPages: number) => void;
}) {
  const t = await getTranslations("statement");
  searchParams = { ...initialValues, ...searchParams };
  searchParams.page = Number(searchParams.page).valueOf();
  searchParams.total_page = Number(searchParams.total_page).valueOf();
  searchParams.page_size = Number(searchParams.page_size).valueOf();

  var statement_list: ModifiedStatementResponse | undefined = undefined;
  try {
    statement_list = processResponse(
      await fetchStatements(searchParams)
    ) as ModifiedStatementResponse;
    statement_list.groupedData = lodash.groupBy(
      statement_list.transactions,
      "date"
    );
    console.log(
      "statement_list.groupedData.length",
      statement_list.transactions.length
    );
    searchParams.total_page = statement_list.total_pages;
    onFetchedData(statement_list.total_pages);
  } catch (e) {
    if (e instanceof AuthError) {
      redirect("/");
    }
  }

  if (!statement_list) return null;

  return (
    <Table className="border border-foreground-200 my-3">
      <StatementTableHeader />
      <TableBody>
        {statement_list.transactions.length > 0 ? (
          <>
            {Object.entries(statement_list.groupedData).map(
              ([date, transactions]: [string, Transaction[]]) => {
                return (
                  <Fragment key={`group-${date}`}>
                    <TableRow className="border-b-1 border-b-foreground-200">
                      <TableCell>
                        <span className="leading-6">{date}</span>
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
                          <FormatWrapper value={transaction.balance_after} />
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
    </Table>
  );
}
const FormatWrapper = ({ value }: { value: number }) => {
  const format = useFormatter();
  return <Span>{`${format.number(value)}`}</Span>;
};
