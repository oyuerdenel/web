import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import StatementTableHeader from "./table-header";
import { TableWidth } from "./table-header";
import { Skeleton } from "@nextui-org/react";
export default function statementSkeleton() {
  return (
    <Table className="border border-foreground-300 rounded-full">
      <StatementTableHeader />
      <TableBody>
        <TableRow className="flex items-center">
          <TableCell className={`${TableWidth.date} `}>
            <Skeleton className="h-3 rounded my-1.5 w-10/12 before:border-t-0" />
          </TableCell>
        </TableRow>
        {Array.from({ length: 5 }, (v: number, i: number) => (
          <SkeletonRow key={i} />
        ))}
        <TableRow className="flex items-center">
          <TableCell className={`${TableWidth.date} `}>
            <Skeleton className="h-3 rounded my-1.5 w-10/12 before:border-t-0" />
          </TableCell>
        </TableRow>
        {Array.from({ length: 2 }, (v: number, i: number) => (
          <SkeletonRow key={i} />
        ))}
      </TableBody>
    </Table>
  );
}

function SkeletonRow() {
  const rnd = Math.floor(Math.random() * 4);
  return (
    <TableRow className="flex items-center">
      <TableCell className={`${TableWidth.time}`}>
        <Skeleton className="h-3 rounded w-10/12  before:border-t-0" />
      </TableCell>
      <TableCell className={`${TableWidth.logo}`}>
        <Skeleton className="h-6 w-6 rounded mr-auto before:border-t-0" />
      </TableCell>
      <TableCell className={`${TableWidth.account_no}`}>
        <Skeleton className="h-3 rounded w-7/12 before:border-t-0" />
      </TableCell>
      <TableCell className={`${TableWidth.account_name}`}>
        <Skeleton className="h-3 rounded before:border-t-0" />
      </TableCell>
      <TableCell className={`${TableWidth.currency}`}>
        <Skeleton className="h-3 rounded w-1/3 self-center mx-auto before:border-t-0" />
      </TableCell>
      <TableCell className={`${TableWidth.debit}`}>
        {rnd === 0 ? (
          <Skeleton className="h-3 rounded w-2/3 ml-auto bg-success-100 after:bg-success-100 before:via-success-200 before:border-success-200/30 before:border-t-0" />
        ) : null}
      </TableCell>
      <TableCell className={`${TableWidth.credit}`}>
        {rnd !== 0 ? (
          <Skeleton className="h-3 rounded w-2/3 ml-auto bg-danger-100 after:bg-danger-100 before:via-danger-200 before:border-danger-200/30 before:border-t-0" />
        ) : null}
      </TableCell>
      <TableCell className={`${TableWidth.description}`}>
        <Skeleton className="h-3 rounded before:border-t-0" />
      </TableCell>
      <TableCell className={`${TableWidth.balance_after}`}>
        <Skeleton className="h-3 rounded w-1/2 ml-auto before:border-t-0" />
      </TableCell>
    </TableRow>
  );
}
