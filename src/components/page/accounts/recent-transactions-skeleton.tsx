import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import RecentTransactionsTableHeader, {
  TableWidth,
} from "./recent-transactions-table-header";
import { Skeleton } from "@nextui-org/react";
export default function RecentTransactionsSkeleton({
  showFrom = false,
}: {
  showFrom?: boolean;
}) {
  return (
    <div className="min-h-32 max-w-[77.625rem] ml-sm overflow-x-auto whitespace-nowrap shrink-0 border rounded border-content3 self-start">
      <RecentTransactionsTableHeader className="w-[77.5rem] min-w-[77.5rem]">
        <TableBody>
          <TableRow className={`items-center h-4`}>
            <TableCell className={`${TableWidth.date} `}>
              <Skeleton className="h-3 rounded my-1.5 w-10/12 before:border-t-0" />
            </TableCell>
          </TableRow>
          {Array.from({ length: 5 }, (v: number, i: number) => (
            <SkeletonRow key={i} />
          ))}
          <TableRow className={`items-center h-4`}>
            <TableCell className={`${TableWidth.date} align-center`}>
              <Skeleton className="h-3 rounded my-1.5 w-10/12 before:border-t-0" />
            </TableCell>
          </TableRow>
          {Array.from({ length: 2 }, (v: number, i: number) => (
            <SkeletonRow key={i} />
          ))}
        </TableBody>
      </RecentTransactionsTableHeader>
    </div>
  );
}

function SkeletonRow({ showFrom = false }: { showFrom?: boolean }) {
  const rnd = Math.floor(Math.random() * 4);
  return (
    <TableRow className="h-4">
      <TableCell className={`${TableWidth.time} align-center`}>
        <Skeleton className="h-3 rounded w-10/12  before:border-t-0" />
      </TableCell>
      <TableCell className={`${TableWidth.logo} align-center`}>
        <Skeleton className="h-6 w-6 rounded mr-auto before:border-t-0" />
      </TableCell>
      {showFrom ? (
        <>
          <TableCell className={`${TableWidth.account_no} align-center`}>
            <Skeleton className="h-3 rounded w-7/12 before:border-t-0" />
          </TableCell>
          <TableCell className={`${TableWidth.account_name} align-center`}>
            <Skeleton className="h-3 rounded before:border-t-0" />
          </TableCell>
        </>
      ) : null}
      <TableCell className={`${TableWidth.account_no} align-center`}>
        <Skeleton className="h-3 rounded w-7/12 before:border-t-0" />
      </TableCell>
      <TableCell className={`${TableWidth.account_name} align-center`}>
        <Skeleton className="h-3 rounded before:border-t-0" />
      </TableCell>
      <TableCell className={`${TableWidth.currency} align-center`}>
        <Skeleton className="h-3 rounded w-1/3 self-center mx-auto before:border-t-0" />
      </TableCell>
      <TableCell className={`${TableWidth.debit} align-center`}>
        {rnd === 0 ? (
          <Skeleton className="h-3 rounded w-2/3 ml-auto bg-success-100 after:bg-success-100 before:via-success-200 before:border-success-200/30 before:border-t-0" />
        ) : null}
      </TableCell>
      <TableCell className={`${TableWidth.credit} align-center`}>
        {rnd !== 0 ? (
          <Skeleton className="h-3 rounded w-2/3 ml-auto bg-danger-100 after:bg-danger-100 before:via-danger-200 before:border-danger-200/30 before:border-t-0" />
        ) : null}
      </TableCell>
      <TableCell className={`${TableWidth.description} align-center`}>
        <Skeleton className="h-3 rounded before:border-t-0" />
      </TableCell>
      <TableCell className={`${TableWidth.balance_after} align-center`}>
        <Skeleton className="h-3 rounded w-1/2 ml-auto before:border-t-0" />
      </TableCell>
    </TableRow>
  );
}
