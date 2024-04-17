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
import { useEffect, useState } from "react";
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
    <div>
      <span>income{statement_list.income}</span>
      <span>total_balance_before{statement_list.total_balance_before}</span>
      <span>total_balance_after{statement_list.total_balance_after}</span>
      <span>total_balance_after{statement_list.current_page}</span>
      <span>total_balance_after{statement_list.expenses}</span>
      {Object.entries(statement_list.groupedData).map(
        ([date, transactions]: [string, Transaction[]]) => {
          return (
            <div key={`group-${date}`}>
              <div className="flex flex-row">
                <span>{date}</span>
              </div>
              {transactions.map((transaction) => (
                <div
                  key={transaction.trans_id}
                  className="flex flex-row pl-10 ml-10 border-l-1 border-foreground-500"
                >
                  <div className="basis-1/12">{transaction.time}</div>
                  <div className="basis-1/12">{transaction.debit} </div>
                  <div className="basis-1/12">{transaction.credit} </div>
                  <div className="basis-1/2 ">{transaction.description}</div>
                  <div className="basis-1/12">{transaction.tofrom_acc_no}</div>
                  <div className="basis-1/12">{transaction.terminal_name}</div>
                </div>
              ))}
            </div>
          );
        }
      )}
    </div>
  );
}
