import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Skeleton } from "@heroui/react";
import clsx from "clsx";
import SkeletonHeader, { TableWidth } from "./skeleton-header";
export default function MainSkeleton({
  className,
}: {
  className?: string;
}) {
  return (
    <SkeletonHeader className={clsx("min-w-[67rem] w-full border-1", className)}>
      <TableBody>
        {Array.from({ length: 15 }, (v: number, i: number) => (
          <SkeletonRow key={i} index={i} />
        ))}
      </TableBody>
    </SkeletonHeader>
  );
}

function SkeletonRow({ index }: { index: number }) {
  return (
    <TableRow>
      <TableCell className={`${TableWidth.time}`}>
        <Skeleton className="h-3 rounded  w-20" />
      </TableCell>
      <TableCell className={`${TableWidth.balance_after}`}>
        <Skeleton className="h-3 rounded w-28" />
      </TableCell>
      <TableCell className={`${TableWidth.balance_after}`}>
        <Skeleton className="h-3 rounded w-28" />
      </TableCell>
      <TableCell className={`${TableWidth.account_name}`}>
        <Skeleton className="h-3 rounded w-16" />
      </TableCell>
      <TableCell className={`${TableWidth.account_name} `}>
        <Skeleton className="h-3 rounded w-16" />
      </TableCell>
      <TableCell className={`${TableWidth.description}`}>
        <Skeleton className="h-3 rounded w-16" />
      </TableCell>
    </TableRow>
  );
}
