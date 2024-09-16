import { Suspense } from "react";
import StatementPagination from "./pagination";
import StatementSkeleton from "./statement-skeleton";
import StatementTable from "@/components/page/statement/statement-table";
import { StatementRequestBody } from "@/lib/data/types";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";

export function Statement({
  searchParams,
}: {
  searchParams: StatementRequestBody;
}) {
  const TranslatedStatementTable = WithTranslationsProvider(StatementTable, [
    "global",
    "statement",
  ]);

  return (
    <Suspense
      key={
        searchParams.account_no +
        searchParams.start_date +
        searchParams.end_date
      }
      fallback={<StatementSkeleton />}
    >
      <TranslatedStatementTable searchParams={searchParams} />
    </Suspense>
  );
}
