import { fetchStatements } from "@/actions/statement";
import {
  StatementRequestBody,
  StatementResponse,
  Transaction,
} from "@/lib/data/types";
import { AuthError } from "@/lib/utils";
import { processResponse } from "@/lib/utils";
import { redirect } from "next/navigation";
import { Pagination } from "@nextui-org/react";
import { Fragment, useEffect, useState } from "react";
import { Image } from "@nextui-org/react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useFormatter } from "next-intl";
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

  console.log("StatementPage.searchParams: ", searchParams);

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
        <TableRow className="border border-foreground-300">
          <TableHead className="">Огноо</TableHead>
          <TableHead className=""></TableHead>
          <TableHead className="">Дансны дугаар</TableHead>
          <TableHead className="">Дансны нэр</TableHead>
          <TableHead className="text-center">Орлого</TableHead>
          <TableHead className="text-center">Зарлага</TableHead>
          <TableHead className="">Валют</TableHead>
          <TableHead className="">Утга</TableHead>
          <TableHead className="">Үлдэгдэл</TableHead>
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
                  <TableRow className="border-b-0">
                    <TableCell>{transaction.time}</TableCell>
                    <TableCell>
                      <Image
                        alt={transaction.jrno}
                        className="w-6 h-6 object-contain"
                        src={transaction.logo_url}
                      />
                    </TableCell>
                    <TableCell>{transaction.tofrom_acc_no}</TableCell>
                    <TableCell>{transaction.terminal_name}</TableCell>
                    <TableCell className="text-green-600 text-right">
                      {transaction.debit == 0 ? (
                        "-"
                      ) : (
                        <FormatWrapper value={transaction.debit} />
                      )}
                    </TableCell>
                    <TableCell className="text-red-600 text-right">
                      {transaction.credit == 0 ? (
                        "-"
                      ) : (
                        <FormatWrapper value={transaction.credit} />
                      )}
                    </TableCell>
                    <TableCell>{transaction.currency}</TableCell>
                    <TableCell>{transaction.description}</TableCell>
                    <TableCell className="text-right">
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
  console.log("formatWrapper:", typeof value);
  return <>{`${format.number(value)}`}</>;
};
