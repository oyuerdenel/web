import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import StatementTableHeader from "./table-header";
import { TableWidth } from "./table-header";
import { Skeleton } from "@nextui-org/react";
export default function statementSkeleton() {
  return (
    <Table className="border border-foreground-300">
      <StatementTableHeader />
      <TableBody>
        {Array.from({ length: 6 }, (v, i) =>
          i === 0 ? (
            <TableRow>
              <TableCell className={`${TableWidth.date}`}>
                <Skeleton className="h-3 rounded" />
              </TableCell>
            </TableRow>
          ) : (
            <TableRow
              className="flex border-b-0 items-center bg-slate-400 border-b-orange-300 border-b-1 content-center"
              key={i}
            >
              <TableCell className={`${TableWidth.date}`}>
                <Skeleton className="h-3 rounded" />
              </TableCell>
              <TableCell className={`${TableWidth.logo} items-center flex`}>
                <Skeleton className="h-10 rounded" />
              </TableCell>
              <TableCell className={`${TableWidth.account_no}`}>
                <Skeleton className="h-3 rounded" />
              </TableCell>
              <TableCell className={`${TableWidth.account_name}`}>
                <Skeleton className="h-3 rounded" />
              </TableCell>
              <TableCell className={`${TableWidth.currency}`}>
                <Skeleton className="h-3 rounded" />
              </TableCell>
              <TableCell className={`${TableWidth.debit}`}>
                <Skeleton className="h-3 rounded" />
              </TableCell>
              <TableCell className={`${TableWidth.credit}`}>
                <Skeleton className="h-3 rounded" />
              </TableCell>
              <TableCell className={`${TableWidth.description}`}>
                <Skeleton className="h-3 rounded" />
              </TableCell>
              <TableCell className={`text-right ${TableWidth.balance_after}`}>
                <Skeleton className="h-3 rounded" />
              </TableCell>
            </TableRow>
          )
        )}
      </TableBody>
    </Table>
  );
}
