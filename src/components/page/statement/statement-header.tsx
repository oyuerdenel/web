import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { NAV_BAR_HEIGHT } from "@/global";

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
          <Head className={`${TableWidth.time}`}>{t("date")}</Head>
          {showFrom && (
            <Head className={`${TableWidth.account_name2}`}>
              {t("account")}
            </Head>
          )}
          <Head
            className={`${
              !showFrom ? TableWidth.account_name : TableWidth.account_name2
            }`}
          >
            {t("account-transferred")}
          </Head>
          <Head className={TableWidth.account_name}>{t("currency")}</Head>
          <Head className={`${TableWidth.description}`}>
            {t("description")}
          </Head>
          <Head className={`${TableWidth.debit}`}>{t("income")}</Head>
          <Head className={`${TableWidth.credit}`}>{t("expense")}</Head>
          <Head className={`${TableWidth.balance_after}`}>{t("balance")}</Head>
        </TableRow>
      </TableHeader>
      {children}
    </Table>
  );
}
export const TableWidth = {
  date: "w-auto text-center",
  time: "w-auto text-center",
  // logo: "w-[5%] text-center",
  account_no: "w-auto text-start",
  account_name: "w-auto text-start",
  account_name2: "w-auto text-start",
  // currency: "w-[8%] text-center",
  debit: "w-auto  text-end",
  credit: "w-auto text-end",
  description: "text-start",
  balance_after: "w-auto text-end",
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
      className={`overflow-x-auto items-center font-normal h-6 align-bottom p-1 ${className}`}
      colSpan={colSpan}
      rowSpan={rowSpan}
    >
      {children}
    </TableHead>
  );
}
