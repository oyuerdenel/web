import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ReactNode } from "react";
import { getTranslations } from "next-intl/server";

export default async function RecentTransactionsTableHeader({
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
          {showFrom && <Head colSpan={2}>{t("account")}</Head>}
          {showFrom && <Head colSpan={2}>{t("account-transferred")}</Head>}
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
  date: "w-[8%] text-center",
  time: "w-[6%] text-center",
  logo: "w-[5%] text-center",
  account_no: "w-[10%] text-start",
  account_name: "w-[19%] text-start",
  currency: "w-[8%] text-center",
  debit: "w-[6%] text-end",
  credit: "w-[6%] text-end",
  description: "w-[30%] text-start",
  balance_after: "w-[10%] text-end",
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
      className={`overflow-x-auto items-center font-normal align-bottom p-1 ${className}`}
      colSpan={colSpan}
      rowSpan={rowSpan}
    >
      {children}
    </TableHead>
  );
}
