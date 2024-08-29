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
import StatementHeader, { TableWidth } from "./statement-header";
import Span from "@/components/atom/sensitive-span";
import { getTranslations } from "next-intl/server";
import FilterInput from "./search";
import { Input } from "@nextui-org/react";
import { Button } from "@nextui-org/react";
import TableList from "./table-list";
const lodash = require("lodash");

type ModifiedStatementResponse = StatementResponse & {
  groupedData: [];
  filter: [];
};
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
  var txns = undefined as Transaction[] | undefined;
  var statement_list: ModifiedStatementResponse | undefined = undefined;
  try {
    statement_list = processResponse(
      await fetchStatements(searchParams)
    ) as ModifiedStatementResponse;
    // statement_list.groupedData = lodash.groupBy(
    //   statement_list.transactions,
    //   "date"
    // );
    const transactions = statement_list?.transactions;

    if (Array.isArray(transactions)) {
      txns = transactions.filter((txn) => txn.tofrom_acc_no == "8000021740");
    }
    statement_list.groupedData = lodash.groupBy(txns, "date");

    searchParams.total_page = statement_list.total_pages;
    onFetchedData(statement_list.total_pages);
  } catch (e) {
    if (e instanceof AuthError) {
      redirect("/login");
    } else {
      throw e;
    }
  }
  const onClick = () => {
    const transactions = statement_list?.transactions;

    if (Array.isArray(transactions)) {
      txns = transactions.filter((txn) => txn.tofrom_acc_no == "8000021740");
    }
  };
  if (!statement_list) return null;
  return (
    <>
      <button></button>
      <TableList statement_list={statement_list}></TableList>
    </>
  );
}
