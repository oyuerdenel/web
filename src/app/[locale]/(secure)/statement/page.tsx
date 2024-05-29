import { Suspense } from "react";
import StatementFilter from "@/components/page/statement/filter";
import StatementTable from "@/components/page/statement/table";
import { StatementRequestBody, StatementResponse } from "@/lib/data/types";
import StatementPagination from "@/components/page/statement/pagination";
import { AuthError, isCustomNumber, processResponse } from "@/lib/utils";
import { fetchStatements } from "@/actions/statement";
import { redirect } from "next/navigation";
import StatementSkeleton from "@/components/page/statement/statement-skeleton";
import ExcelButton from "@/components/page/statement/excel-button";
import PdfButton from "@/components/page/statement/pdf-button";
const lodash = require("lodash");
import WithTranslationsProvider from "@/components/atom/with-translations-provider";

type ModifiedStatementResponse = StatementResponse & { groupedData: [] };
const initialValues: StatementRequestBody = {
  account_no: "",
  start_date: new Date(Date.now()).toISOString().substring(0, 10),
  end_date: new Date(Date.now()).toISOString().substring(0, 10),
  page: 1,
  page_size: 25,
};

export default async function Page({
  searchParams,
}: {
  searchParams?: StatementRequestBody;
}) {
  searchParams = { ...initialValues, ...searchParams };
  searchParams.page = Number(searchParams.page).valueOf();
  searchParams.page_size = Number(searchParams.page_size).valueOf();
  if (isCustomNumber(searchParams?.total_page)) {
    searchParams.total_page = Number(searchParams.total_page).valueOf();
  }

  if (!searchParams.total_page) {
    var statement_list: ModifiedStatementResponse;
    try {
      statement_list = processResponse<StatementResponse>(
        await fetchStatements(searchParams)
      ) as ModifiedStatementResponse;
    } catch (e) {
      if (e instanceof AuthError) {
        redirect("/?callbackUrl=/accounts");
      } else {
        throw e;
      }
    }

    if (!searchParams.total_page) {
      const statement_list = processResponse(
        await fetchStatements(searchParams)
      ) as ModifiedStatementResponse;

      if (isCustomNumber(statement_list?.total_pages)) {
        searchParams.total_page = Number(statement_list.total_pages).valueOf();
      }
    }
  }
  const TranslatedStatementFilter = WithTranslationsProvider(StatementFilter, ["global", "statement"]);
  return (
    <div className="w-full">
      <TranslatedStatementFilter searchParams={searchParams} />
      <div>
        <ExcelButton
          products={"Bogdbank"}
          productExports={"sheet"}
          searchParams={searchParams}
        />
        <PdfButton
          products={"Bogdbank"}
          productExports={"sheet"}
          searchParams={searchParams}
        />
      </div>
      <StatementPagination searchParams={searchParams}>
        <Suspense
          key={
            searchParams.account_no +
            searchParams.start_date +
            searchParams.end_date +
            searchParams.page +
            searchParams.page_size +
            searchParams.total_page
          }
          fallback={<StatementSkeleton />}
        >
          <StatementTable searchParams={searchParams} />
        </Suspense>
      </StatementPagination>
    </div>
  );
}
