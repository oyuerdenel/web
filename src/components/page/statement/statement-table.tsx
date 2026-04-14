"use client";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { fetchStatements } from "@/actions/statement";
import {
  ModifiedStatementResponse,
  StatementRequestBody,
  StatementResponse,
  Transaction,
} from "@/lib/data/types";
import { AuthError, formatLocalDate } from "@/lib/utils";
import { redirect } from "next/navigation";
import TransactionsTable from "./transactions-table";
import { useTranslations } from "next-intl";
import { processResponse } from "@/lib/utils/client";
import { toast } from "sonner";
import StatementFilter from "./filter";
import StatementSkeleton from "./statement-skeleton";

export default function StatementTable({
  searchParams,
  onFetchedData = () => {},
}: {
  searchParams?: StatementRequestBody;
  onFetchedData?: (totalPages: number) => void;
}) {
  const t = useTranslations("statement");

  const clientDateDefaults = useMemo(() => {
    const today = new Date();
    return {
      account_no: "",
      start_date: formatLocalDate(
        new Date(today.getFullYear(), today.getMonth(), 1)
      ),
      end_date: formatLocalDate(today),
    } as StatementRequestBody;
  }, []);

  const effectiveSearchParams = useMemo(
    () => ({ ...clientDateDefaults, ...searchParams }),
    [clientDateDefaults, searchParams]
  );

  const [statementList, setStatementList] = useState(
    undefined as ModifiedStatementResponse | undefined
  );

  /**
   * type expense | income filter-ээс орж ирэх searchParam орсон үед
   */
  const [searchParamsWithFilter, setSearchParamsWithFilter] = useState(
    effectiveSearchParams
  );

  const [filters, setFilters] = useState(
    [] as ((txns: Transaction[]) => Transaction[])[] | undefined
  );

  const doFetch = useCallback((filter: StatementRequestBody) => {
    fetchStatements(filter)
      .then((rsp) => {
        return Promise.resolve(processResponse(rsp));
      })
      .then((resp: ModifiedStatementResponse) => {
        setStatementList(resp);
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

  useEffect(() => {
    setSearchParamsWithFilter(effectiveSearchParams);
    doFetch(effectiveSearchParams);

  }, [effectiveSearchParams]);

  useEffect(() => {
    if (searchParamsWithFilter === effectiveSearchParams) return;

    doFetch(searchParamsWithFilter);
  }, [searchParamsWithFilter, effectiveSearchParams]);

  const handleFilter = (
    params: StatementRequestBody,
    filters?: ((txns: Transaction[]) => Transaction[])[]
  ) => {
    setSearchParamsWithFilter(params);
    setFilters(filters);
  };

  const filteredTransactions = useMemo(() => {
    let editedFilters = filters;
    if (!editedFilters) {
      editedFilters = [];
    }
    let filtered = statementList?.transactions || ([] as Transaction[]);

    if (searchParamsWithFilter.type == "expense") {
      editedFilters.push((txns) => txns.filter((txn) => txn.credit > 0));
    } else if (searchParamsWithFilter.type == "income") {
      editedFilters.push((txns) => txns.filter((txn) => txn.debit > 0));
    }

    if (Array.isArray(editedFilters) && editedFilters.length > 0) {
      filtered = editedFilters.reduce((txns, filter) => filter(txns), filtered);
    }

    return filtered;
  }, [searchParamsWithFilter, filters, statementList]);

  return (
    <>
      <StatementFilter
        searchParams={searchParamsWithFilter}
        onFilter={handleFilter}
        numRows={statementList?.rows}
      />
      <div className="min-h-32 flex shrink-0 border rounded border-content3 mt-sm whitespace-nowrap overflow-x-auto">
        {!statementList && <StatementSkeleton className="w-full" />}
        {statementList && (
          <TransactionsTable
            filtered={
              (searchParamsWithFilter.type != "all" &&
                !!searchParamsWithFilter.type) ||
              !!searchParamsWithFilter.account ||
              !!searchParamsWithFilter.description ||
              !!searchParamsWithFilter.maxAmount ||
              !!searchParamsWithFilter.minAmount
            }
            transactionsResponse={statementList}
            transactions={filteredTransactions}
            className="min-w-[65.625rem] w-full"
          />
        )}
      </div>
    </>
  );
}
