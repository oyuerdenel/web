import { Suspense } from "react";
import StatementFilter from "@/components/page/statement/filter";
import { StatementRequestBody } from "@/lib/data/types";
import { isCustomNumber } from "@/lib/utils";
import ExcelButton from "@/components/page/statement/excel-button";
import PdfButton from "@/components/page/statement/pdf-button";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import { Statement } from "@/components/page/statement/statement";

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
  const TranslatedStatementFilter = WithTranslationsProvider(StatementFilter, [
    "global",
    "statement",
  ]);
  return (
    <div className="w-full">
      <Suspense>
        <TranslatedStatementFilter searchParams={searchParams} />
      </Suspense>
      <div className="flex flex-row gap-1">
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
      <Statement searchParams={searchParams} />
    </div>
  );
}
