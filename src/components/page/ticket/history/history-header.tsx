import { Table, TableHeader, TableRow } from "@/components/ui/table";
import { NAV_BAR_HEIGHT } from "@/global";
import { useTranslations } from "next-intl";
import { Head } from "../../statement/statement-header";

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
          <Head align="end">{t("ticket.buy")}</Head>
          <Head align="end">{t("ticket.sell")}</Head>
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