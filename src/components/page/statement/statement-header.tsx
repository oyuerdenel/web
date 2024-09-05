import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ReactNode } from "react";
import { getTranslations } from "next-intl/server";

export default async function StatementHeader({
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
      <TableHeader className="bg-content2 [&_tr]:border-b-content2">
        <TableRow className="">
          <Head rowSpan={showFrom?2:1} className={TableWidth.time}>{t("date")}</Head>
          <Head rowSpan={showFrom?2:1} className={TableWidth.logo}></Head>
          {showFrom && <Head colSpan={2}>{t("from")}</Head>}
          {showFrom && <Head colSpan={2}>{t("to")}</Head>}
          {!showFrom && <Head className={TableWidth.account_no}>{t("account-number")}</Head>}
          {!showFrom && <Head className={TableWidth.account_name}>{t("account-name")}</Head>}
          <Head rowSpan={showFrom?2:1} className={TableWidth.currency}>{t("currency")}</Head>
          <Head rowSpan={showFrom?2:1} className={TableWidth.debit}>{t("income")}</Head>
          <Head rowSpan={showFrom?2:1} className={TableWidth.credit}>{t("expense")}</Head>
          <Head rowSpan={showFrom?2:1} className={TableWidth.description}>{t("description")}</Head>
          <Head rowSpan={showFrom?2:1} className={TableWidth.balance_after}>{t("balance")}</Head>
        </TableRow>
        {showFrom && <TableRow className="">
          <Head className={TableWidth.account_no}>{t("account-number")}</Head>
          <Head className={TableWidth.account_name}>{t("account-name")}</Head>
          <Head className={TableWidth.account_no}>{t("account-number")}</Head>
          <Head className={TableWidth.account_name}>{t("account-name")}</Head>
        </TableRow>}
      </TableHeader>
      {children}
    </Table>
  );
}
export const TableWidth = {
  date: "basis-[8%] text-center",
  time: "basis-[6%] text-center",
  logo: "basis-[5%] text-center",
  account_no: "basis-[10%] text-start",
  account_name: "basis-[19%] text-start",
  currency: "basis-[8%] text-center",
  debit: "basis-[6%] text-end",
  credit: "basis-[6%] text-end",
  description: "basis-[30%] text-start",
  balance_after: "basis-[10%] text-end",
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
      className={`overflow-x-auto items-center text-xs font-normal h-6 align-bottom p-1 ${className}`}
      colSpan={colSpan}
      rowSpan={rowSpan}
    >
      {children}
    </TableHead>
  );
}
