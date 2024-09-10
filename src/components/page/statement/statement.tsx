import { Suspense } from "react";
import StatementPagination from "./pagination";
import StatementSkeleton from "./statement-skeleton";
import StatementTable from "@/components/page/statement/statement-table";
import { StatementRequestBody } from "@/lib/data/types";

export function Statement({
  searchParams,
}: {
  searchParams: StatementRequestBody;
}) {
  return (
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
        <StatementSkeleton />
        <StatementTable searchParams={searchParams} />
      </Suspense>
    </StatementPagination>
  );
}
