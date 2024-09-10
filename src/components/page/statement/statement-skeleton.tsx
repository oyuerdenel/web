import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { TableWidth } from "./statement-header";
import { Skeleton } from "@nextui-org/react";
import StatementHeader from "./statement-header";
export default function statementSkeleton() {
  return (
    <div className="min-h-32 w-[70rem] overflow-x-auto whitespace-nowrap shrink-0 border rounded border-content3 self-start">
      <StatementHeader>
        <TableBody>
          <TableRow>
            <TableCell className={`${TableWidth.date} w-28 `}>
              <Skeleton className="h-3 rounded my-1.5 w-10/12 before:border-t-0" />
            </TableCell>
          </TableRow>
          {Array.from({ length: 5 }, (v: number, i: number) => (
            <SkeletonRow key={i} />
          ))}
          <TableRow>
            <TableCell className={`${TableWidth.date} w-28`}>
              <Skeleton className="h-3 rounded my-1.5 w-10/12 before:border-t-0" />
            </TableCell>
          </TableRow>
          {Array.from({ length: 2 }, (v: number, i: number) => (
            <SkeletonRow key={i} />
          ))}
        </TableBody>
      </StatementHeader>
    </div>
  );
}

function SkeletonRow() {
  const rnd = Math.floor(Math.random() * 4);
  return (
    <TableRow>
      <TableCell className={`${TableWidth.time} flex justify-end w-20`}>
        <Skeleton className="h-3 rounded w-2/3 before:border-t-0 self-end" />
      </TableCell>
      <TableCell className={`${TableWidth.account_name} w-24`}>
        <Skeleton className="h-3 rounded before:border-t-0 w-16" />
      </TableCell>
      <TableCell className={`${TableWidth.description}`}>
        <Skeleton className="h-3 rounded before:border-t-0 w-full" />
      </TableCell>
      <TableCell className={`${TableWidth.debit} w-28`}>
        {rnd === 0 ? (
          <Skeleton className="h-3 rounded w-2/3 ml-auto bg-success-100 after:bg-success-100 before:via-success-200 before:border-success-200/30 before:border-t-0" />
        ) : null}
      </TableCell>
      <TableCell className={`${TableWidth.credit} w-28`}>
        {rnd !== 0 ? (
          <Skeleton className="h-3 rounded w-2/3 ml-auto before:border-danger-200/30 before:border-t-0" />
        ) : null}
      </TableCell>
      <TableCell className={`${TableWidth.balance_after} align-center`}>
        <Skeleton className="h-3 rounded w-1/2 ml-auto before:border-t-0" />
      </TableCell>
    </TableRow>
  );
}
