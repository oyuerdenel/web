"use client";
import React, { ReactNode } from "react";
import { fetchStatements } from "@/actions/statement";
import {
  StatementRequestBody,
  StatementResponse,
  Transaction,
} from "@/lib/data/types";
import { AuthError } from "@/lib/utils";
import { redirect } from "next/navigation";
import TransactionsTable from "./transactions-table";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { processResponse } from "@/lib/utils/client";
import { toast } from "sonner";
import StatementFilter from "./filter";
import StatementSkeleton from "./statement-skeleton";

type ModifiedStatementResponse = StatementResponse & { groupedData: [] };
const initialValues: StatementRequestBody = {
  account_no: "",
  start_date: new Date(Date.now()).toISOString().substring(0, 10),
  end_date: new Date(Date.now()).toISOString().substring(0, 10),
};
export default function StatementTable({
  searchParams,
  onFetchedData = () => {},
}: {
  searchParams: StatementRequestBody;
  onFetchedData?: (totalPages: number) => void;
}) {
  const t = useTranslations("statement");
  searchParams = { ...initialValues, ...searchParams };
  const [statementList, setStatementList] = useState(
    undefined as ModifiedStatementResponse | undefined
  );
  const [clientSearchParams, setSearchParams] = useState(searchParams);
  const [transactions, setTransactions] = useState([] as Transaction[]);
  const [filters, setFilters] = useState(
    [] as ((txns: Transaction[]) => Transaction[])[] | undefined
  );

  useEffect(() => {
    fetchStatements(searchParams)
      .then((rsp) => {
        return Promise.resolve(processResponse(rsp));
      })
      .then((resp: ModifiedStatementResponse) => {
        setStatementList(resp);
        setTransactions(resp.transactions);
      })
      .catch((e) => {
        if (e instanceof AuthError) {
          redirect("/login");
        } else if (e instanceof Error) {
          toast.error(e.message);
        } else if (!!e) {
          toast.error(e as string);
        }
      });
  }, []);

  const applyFilters = () => {
    let filteredTransactions =
      statementList?.transactions || ([] as Transaction[]);
    if (clientSearchParams.type == "expense") {
      filteredTransactions = filteredTransactions.filter(
        (txn) => txn.credit > 0
      );
    } else if (clientSearchParams.type == "income") {
      filteredTransactions = filteredTransactions.filter(
        (txn) => txn.debit > 0
      );
    }

    if (Array.isArray(filters) && filters.length > 0) {
      filteredTransactions = filters.reduce(
        (txns, filter) => filter(txns),
        filteredTransactions
      );
    }

    setTransactions(filteredTransactions);
  };

  const handleFilter = (
    params: StatementRequestBody,
    filters?: ((txns: Transaction[]) => Transaction[])[]
  ) => {
    setSearchParams(params);
    setFilters(filters);
  };

  useEffect(() => {
    applyFilters();
  }, [clientSearchParams, filters, statementList]);

  console.log("clientSearchParams", clientSearchParams);

  return (
    <>
      <StatementFilter
        searchParams={clientSearchParams}
        onFilter={handleFilter}
      />
      <div className="min-h-32 flex w-fit shrink-0 border rounded border-content3 mt-sm whitespace-nowrap overflow-x-auto">
        {!statementList && <StatementSkeleton />}
        {statementList && (
          <TransactionsTable
            filtered={
              clientSearchParams.type != "all" && !!clientSearchParams.type ||
              !!clientSearchParams.account ||
              !!clientSearchParams.description ||
              !!clientSearchParams.maxAmount ||
              !!clientSearchParams.minAmount
            }
            transactionsResponse={statementList}
            transactions={transactions}
            className="min-w-[65.625rem] w-full"
          />
        )}
      </div>
    </>
  );
}
