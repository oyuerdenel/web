import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Skeleton } from "@heroui/react";
import StatementHeader from "./statement-header";
import clsx from "clsx";
import Head from "@/components/atom/table-header";
export default function StatementSkeleton({
  className,
}: {
  className?: string;
}) {
  return (
    <StatementHeader className={clsx("min-w-[67rem]", className)}>
      <TableBody>
        <TableRow>
          <Head className={"w-28"}>
            <Skeleton className="h-3 rounded my-1.5 w-10/12 before:border-t-0" />
          </Head>
        </TableRow>
        {Array.from({ length: 5 }, (v: number, i: number) => (
          <SkeletonRow key={i} index={i} />
        ))}
        <TableRow>
          <Head className={"w-28"}>
            <Skeleton className="h-3 rounded my-1.5 w-10/12 before:border-t-0" />
          </Head>
        </TableRow>
        {Array.from({ length: 2 }, (v: number, i: number) => (
          <SkeletonRow key={i} index={i} />
        ))}
      </TableBody>
    </StatementHeader>
  );
}

function SkeletonRow({ index }: { index: number }) {
  return (
    <TableRow>
      <Head className={`flex justify-end w-20`}>
        <Skeleton className="h-3 rounded w-2/3 before:border-t-0 self-end" />
      </Head>
      <Head className={`w-24`}>
        <Skeleton className="h-3 rounded before:border-t-0 w-16" />
      </Head>
      <Head className={`w-24`}>
        <Skeleton className="h-3 rounded before:border-t-0 w-16" />
      </Head>
      <Head>
        <Skeleton className="h-3 rounded before:border-t-0 w-full" />
      </Head>
      <Head className={`w-28`}>
        {index % 4 === 0 ? (
          <Skeleton className="h-3 rounded w-2/3 ml-auto bg-success-100 after:bg-success-100 before:via-success-200 before:border-success-200/30 before:border-t-0" />
        ) : null}
      </Head>
      <Head className={`w-28`}>
        {index % 4 !== 0 ? (
          <Skeleton className="h-3 rounded w-2/3 ml-auto before:border-t-0" />
        ) : null}
      </Head>
      <Head className={`w-28`}>
        <Skeleton className="h-3 rounded w-2/3 ml-auto before:border-t-0" />
      </Head>
    </TableRow>
  );
}
