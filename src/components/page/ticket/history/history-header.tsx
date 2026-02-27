import Head from "@/components/atom/table-header";
import { Table, TableHeader, TableRow } from "@/components/ui/table";
import { NAV_BAR_HEIGHT } from "@/global";
import { useTranslations } from "next-intl";

export default function HistoryHeader({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const t = useTranslations("transfer");
  return (
    <Table className={className}>
      <TableHeader className={`sticky top-[${NAV_BAR_HEIGHT}px]`}>
        <TableRow>
          <Head>{t("date")}</Head>
          <Head>{t("ticket.deal-number")}</Head>
          <Head textAlign="end">{t("ticket.buy")}</Head>
          <Head textAlign="end">{t("ticket.sell")}</Head>
          <Head>{t("sender")}</Head>
          <Head>{t("receiver")}</Head>
          <Head>{t("status")}</Head>
          <Head>{t("description")}</Head>
        </TableRow>
      </TableHeader>
      {children}
    </Table>
  );
}