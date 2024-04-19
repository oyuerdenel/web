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
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useFormatter } from "next-intl";
import { TableWidth } from "./table-width";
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
  searchParams?: StatementRequestBody;
  onFetchedData?: (totalPages: number) => void;
}) {
  // console.log("StatementTable.searchParams: ", searchParams)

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
    searchParams.total_page = statement_list.total_pages;
    onFetchedData(statement_list.total_pages);
  } catch (e) {
    if (e instanceof AuthError) {
      redirect("/");
    }
  }

  if (!statement_list) return null;

  return (
    <Table className="border border-foreground-300">
      <TableHeader>
        <TableRow className="flex">
          <TableHead
            className={`${TableWidth.date} flex items-center justify-center`}
          >
            Огноо
          </TableHead>
          <TableHead
            className={`${TableWidth.logo} flex items-center justify-center`}
          ></TableHead>
          <TableHead
            className={` ${TableWidth.account_no} flex items-center justify-start`}
          >
            Дансны дугаар
          </TableHead>
          <TableHead
            className={`${TableWidth.account_name} flex items-center justify-start`}
          >
            Дансны нэр
          </TableHead>
          <TableHead
            className={`${TableWidth.currency} flex items-center justify-start`}
          >
            Валют
          </TableHead>
          <TableHead
            className={`${TableWidth.debit} text-center flex items-center justify-center`}
          >
            Орлого
          </TableHead>
          <TableHead
            className={`${TableWidth.credit} flex items-center justify-center`}
          >
            Зарлага
          </TableHead>
          <TableHead
            className={`${TableWidth.description} flex items-center justify-start`}
          >
            Утга
          </TableHead>
          <TableHead
            className={`${TableWidth.balance_after} flex items-center justify-end`}
          >
            Үлдэгдэл
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Object.entries(statement_list.groupedData).map(
          ([date, transactions]: [string, Transaction[]]) => {
            return (
              <Fragment key={`group-${date}`}>
                <TableRow>
                  <TableCell>
                    <span>{date}</span>
                  </TableCell>
                </TableRow>
                {transactions.map((transaction) => (
                  <TableRow className="flex border-b-0" key={transaction.jrno}>
                    <TableCell className={`${TableWidth.date} text-center`}>
                      {transaction.time}
                    </TableCell>
                    <TableCell className={`${TableWidth.logo} justify-center`}>
                      <Image
                        alt={transaction.jrno}
                        className="w-6 h-6 object-contain"
                        src={transaction.logo_url}
                      />
                    </TableCell>
                    <TableCell className={`${TableWidth.account_no} text-left`}>
                      {transaction.tofrom_acc_no}
                    </TableCell>
                    <TableCell className={`${TableWidth.account_name}`}>
                      {transaction.terminal_name}
                    </TableCell>
                    <TableCell className={`${TableWidth.currency}`}>
                      {transaction.currency}
                    </TableCell>
                    <TableCell
                      className={`text-green-600 text-right ${TableWidth.debit}`}
                    >
                      {transaction.debit == 0 ? (
                        "-"
                      ) : (
                        <FormatWrapper value={transaction.debit} />
                      )}
                    </TableCell>
                    <TableCell
                      className={`text-red-600 text-right ${TableWidth.credit}`}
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
                      className={`text-right ${TableWidth.balance_after}`}
                    >
                      <FormatWrapper value={transaction.balance_after} />
                    </TableCell>
                  </TableRow>
                ))}
              </Fragment>
            );
          }
        )}
      </TableBody>
    </Table>
  );
}
const FormatWrapper = ({ value }: { value: number }) => {
  const format = useFormatter();
  return <>{`${format.number(value)}`}</>;
};
