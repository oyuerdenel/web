import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ReactNode } from "react";
import { NAV_BAR_HEIGHT } from "@/global";
import { getTranslations } from "next-intl/server";

export default async function HistoryHeader({
  className,
  showFrom = false,
  children,
}: {
  className?: string;
  showFrom?: boolean;
  children: React.ReactNode;
}) {
  const t = await getTranslations("transfer");
  return (
    <Table className={className}>
      <TableHeader className={`sticky top-[${NAV_BAR_HEIGHT}px]`}>
        <TableRow>
          <Head className={`${TableWidth.date}`}>{t("date")}</Head>
          <Head className={`${TableWidth.deal_code}`}>{t("ticket.deal-number")}</Head>
          <Head className={`${TableWidth.buy}`}>{t("ticket.buy")}</Head>
          <Head className={TableWidth.sell}>{t("ticket.sell")}</Head>
          <Head className={`${TableWidth.buy_acc}`}>{t("sender")}</Head>
          <Head className={`${TableWidth.sell_acc}`}>{t("receiver")}</Head>
          <Head className={`${TableWidth.status}`}>{t("status")}</Head>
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
  sell: "w-auto text-end font-semibold",
  status: "w-auto text-start font-semibold",
  description: "w-auto text-start font-semibold",
  sell_acc: "w-auto text-start font-semibold",
  buy_acc: "w-auto text-start font-semibold",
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
