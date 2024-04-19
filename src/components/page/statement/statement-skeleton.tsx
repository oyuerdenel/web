import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
  TableHead,
} from "@/components/ui/table";
import { Skeleton, Card } from "@nextui-org/react";
import { TableWidth } from "./table-width";
export default function statementSkeleton() {
  return (
    <Table className="border border-foreground-300">
      <TableHeader>
        <TableRow className="flex border-b-0">
          <TableHead
            className={`${TableWidth.date} text-right flex items-center justify-center`}
          >
            Огноо
          </TableHead>
          <TableHead
            className={`${TableWidth.logo} text-right flex items-center justify-center`}
          ></TableHead>
          <TableHead
            className={`${TableWidth.account_no} text-right flex items-center justify-center`}
          >
            Дансны дугаар
          </TableHead>
          <TableHead
            className={`${TableWidth.account_name} text-right flex items-center justify-center`}
          >
            Дансны нэр
          </TableHead>
          <TableHead
            className={`${TableWidth.debit} text-right flex items-center justify-center`}
          >
            Орлого
          </TableHead>
          <TableHead
            className={`${TableWidth.credit} text-right flex items-center justify-center`}
          >
            Зарлага
          </TableHead>
          <TableHead
            className={`${TableWidth.currency} text-right flex items-center justify-center`}
          >
            Валют
          </TableHead>
          <TableHead
            className={`${TableWidth.description} text-right flex items-center justify-center`}
          >
            Утга
          </TableHead>
          <TableHead
            className={`${TableWidth.balance_after} text-right flex items-center justify-center`}
          >
            Үлдэгдэл
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: 5 }, (v, i) => (
          <TableRow className="flex border-b-0 align-middle" key={i}>
            <TableCell className={`${TableWidth.date} text-right`}>
              <Skeleton className="h-3 rounded" />
            </TableCell>
            <TableCell className={`${TableWidth.logo}`}>
              <Skeleton className="h-6 rounded" />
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
            <TableCell
              className={`text-green-600 text-right ${TableWidth.debit}`}
            >
              <Skeleton className="h-3 rounded" />
            </TableCell>
            <TableCell
              className={`text-red-600 text-right ${TableWidth.credit}`}
            >
              <Skeleton className="h-3 rounded" />
            </TableCell>
            <TableCell className={`${TableWidth.description}`}>
              <Skeleton className="h-3 rounded" />
            </TableCell>
            <TableCell className={`text-right ${TableWidth.balance_after}`}>
              <Skeleton className="h-3 rounded" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
