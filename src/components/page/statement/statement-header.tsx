import { Table, TableHeader, TableRow } from "@/components/ui/table";
import { useTranslations } from "next-intl";
import { NAV_BAR_HEIGHT } from "@/global";
import Head from "@/components/atom/table-header";

export default function StatementHeader({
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
      <TableHeader className={`sticky top-[${NAV_BAR_HEIGHT}px]`}>
        <TableRow>
          <Head>{t("date")}</Head>
          {showFrom && (
            <Head>
              {t("account")}
            </Head>
          )}
          <Head>
            {t("account-transferred")}
          </Head>
          <Head w_auto={false}>{t("description")}</Head>
          <Head>{t("currency")}</Head>
          <Head textAlign="end">{t("income")}</Head>
          <Head textAlign="end">{t("expense")}</Head>
          <Head textAlign="end">{t("balance")}</Head>
        </TableRow>
      </TableHeader>
      {children}
    </Table>
  );
}
