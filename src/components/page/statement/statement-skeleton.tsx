import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { TableWidth } from "./statement-header";
import { Skeleton } from "@nextui-org/react";
import StatementHeader from "./statement-header";
import clsx from "clsx";
export default function StatementSkeleton({
  className,
}: {
  className?: string;
}) {
  return (
    <StatementHeader className={clsx("min-w-[67rem]", className)}>
      <TableBody>
        <TableRow>
          <TableCell className={`${TableWidth.date} w-28 `}>
            <Skeleton className="h-3 rounded my-1.5 w-10/12 before:border-t-0" />
          </TableCell>
        </TableRow>
        {Array.from({ length: 5 }, (v: number, i: number) => (
          <SkeletonRow key={i} index={i} />
        ))}
        <TableRow>
          <TableCell className={`${TableWidth.date} w-28`}>
            <Skeleton className="h-3 rounded my-1.5 w-10/12 before:border-t-0" />
          </TableCell>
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
      <TableCell className={`${TableWidth.time} flex justify-end w-20`}>
        <Skeleton className="h-3 rounded w-2/3 before:border-t-0 self-end" />
      </TableCell>
      <TableCell className={`${TableWidth.account_name} w-24`}>
        <Skeleton className="h-3 rounded before:border-t-0 w-16" />
      </TableCell>
      <TableCell className={`${TableWidth.account_name} w-24`}>
        <Skeleton className="h-3 rounded before:border-t-0 w-16" />
      </TableCell>
      <TableCell className={`${TableWidth.description}`}>
        <Skeleton className="h-3 rounded before:border-t-0 w-full" />
      </TableCell>
      <TableCell className={`${TableWidth.debit} w-28`}>
        {index % 4 === 0 ? (
          <Skeleton className="h-3 rounded w-2/3 ml-auto bg-success-100 after:bg-success-100 before:via-success-200 before:border-success-200/30 before:border-t-0" />
        ) : null}
      </TableCell>
      <TableCell className={`${TableWidth.credit} w-28`}>
        {index % 4 !== 0 ? (
          <Skeleton className="h-3 rounded w-2/3 ml-auto before:border-t-0" />
        ) : null}
      </TableCell>
      <TableCell className={`${TableWidth.balance_after} w-28`}>
        <Skeleton className="h-3 rounded w-2/3 ml-auto before:border-t-0" />
      </TableCell>
    </TableRow>
  );
}
