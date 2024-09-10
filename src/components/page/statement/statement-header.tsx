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
      <TableHeader>
        <TableRow>
          <Head className={TableWidth.time}>{t("date")}</Head>
          {showFrom && (
            <Head className={TableWidth.account_name2}>{t("account")}</Head>
          )}
          <Head
            className={
              !showFrom ? TableWidth.account_name : TableWidth.account_name2
            }
          >
            {t("account-transferred")}
          </Head>
          <Head className={TableWidth.description}>{t("description")}</Head>
          <Head className={TableWidth.debit}>{t("income")}</Head>
          <Head className={TableWidth.credit}>{t("expense")}</Head>
          <Head className={TableWidth.balance_after}>{t("balance")}</Head>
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
  // account_no: "w-[10%] text-start",
  account_name: "w-auto text-start",
  account_name2: "w-auto text-start",
  // currency: "w-[8%] text-center",
  debit: "w-auto  text-end",
  credit: "w-auto text-end",
  description: "text-start",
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
      className={`overflow-x-auto items-center font-normal h-6 align-bottom p-1 ${className}`}
      colSpan={colSpan}
      rowSpan={rowSpan}
    >
      {children}
    </TableHead>
  );
}
