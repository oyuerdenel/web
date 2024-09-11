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
    <Suspense
      key={
        searchParams.account_no +
        searchParams.start_date +
        searchParams.end_date
      }
      fallback={<StatementSkeleton />}
    >
      <StatementTable searchParams={searchParams} />
    </Suspense>
  );
}
