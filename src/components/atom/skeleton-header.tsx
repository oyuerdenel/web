import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { NAV_BAR_HEIGHT } from "@/global";
import { Skeleton } from "@heroui/react";

export default function SkeletonHeader({
  className,
  showFrom = false,
  children,
}: {
  className?: string;
  showFrom?: boolean;
  children: React.ReactNode;
}) {
  const t = useTranslations("statement");
  return (
    <Table className={className}>
      <TableHeader className={`sticky top-[${NAV_BAR_HEIGHT}px] h-xl`}>
        <TableRow>
          <Head className={`${TableWidth.time}`}></Head>
          <Head className={`${TableWidth.description}`}></Head>
          <Head className={`${TableWidth.account_name}`}></Head>
          <Head className={`${TableWidth.debit}`}></Head>
          <Head className={`${TableWidth.credit}`}></Head>
          <Head className={`${TableWidth.balance_after}`}></Head>
        </TableRow>
      </TableHeader>
      {children}
    </Table>
  );
}
export const TableWidth = {
  date: "w-auto text-start font-semibold",
  time: "w-auto text-center font-semibold",
  account_no: "w-auto text-start font-semibold",
  account_name: "w-auto text-start font-semibold",
  account_name2: "w-auto text-start font-semibold",
  debit: "w-auto  text-end font-semibold",
  credit: "w-auto text-end font-semibold",
  description: "text-start font-semibold",
  balance_after: "w-auto text-end font-semibold",
};
function Head({
  className,
  colSpan,
  rowSpan,
  children,
}: {
  className?: string;
  colSpan?: number;
  rowSpan?: number;
  children?: ReactNode;
}) {
  return (
    <TableHead
      className={`overflow-x-auto items-center font-normal align-bottom ${className}`}
      colSpan={colSpan}
      rowSpan={rowSpan}
    >
      {children}
    </TableHead>
  );
}
