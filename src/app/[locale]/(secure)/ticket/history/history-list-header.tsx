import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ReactNode } from "react";
import { NAV_BAR_HEIGHT } from "@/global";
import { getTranslations } from "next-intl/server";

export default async function HistoryListHeader({
  className,
  showFrom = false,
  children,
}: {
  className?: string;
  showFrom?: boolean;
  children: React.ReactNode;
}) {
    const t = await getTranslations("statement");
  return (
    <Table className={className}>
      <TableHeader className={`sticky top-[${NAV_BAR_HEIGHT}px]`}>
        <TableRow>
          <Head className={`${TableWidth.date}`}>{t("date")}</Head>
          <Head className={`${TableWidth.deal_code}`}>Хэлцлийн дугаар</Head>
          <Head className={`${TableWidth.buy}`}>Авах</Head>
          <Head className={TableWidth.sell}>Зарах</Head>
          <Head className={`${TableWidth.status}`}>Төлөв</Head>
          <Head className={`${TableWidth.description}`}>{t("description")}</Head>
        </TableRow>
      </TableHeader>
      {children}
    </Table>
  );
}
export const TableWidth = {
  date: "w-auto text-start font-semibold",
  deal_code: "w-auto text-start font-semibold",
  buy: "w-auto text-end font-semibold",
  sell: "w-auto text-start font-semibold",
  status: "w-auto text-start font-semibold",
  description: "w-auto  text-star font-semibold",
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
