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
      <TableHeader>
        <TableRow>
          <Head rowSpan={showFrom ? 2 : 1} className={`${TableWidth.time} font-semibold`}>
            {t("date")}
          </Head>
          {showFrom && <Head className="font-semibold">{t("account")}</Head>}
          <Head className="font-semibold">{t("account-transferred")}</Head>
          {!showFrom && (
            <Head rowSpan={showFrom ? 2 : 1} className={TableWidth.currency}>
              {t("currency")}
            </Head>
          )}
          <Head rowSpan={showFrom ? 2 : 1} className={TableWidth.description}>
            {t("description")}
          </Head>
          <Head rowSpan={showFrom ? 2 : 1} className={TableWidth.debit}>
            {t("income")}
          </Head>
          <Head rowSpan={showFrom ? 2 : 1} className={TableWidth.credit}>
            {t("expense")}
          </Head>
          <Head rowSpan={showFrom ? 2 : 1} className={TableWidth.balance_after}>
            {t("balance")}
          </Head>
        </TableRow>
      </TableHeader>
      {children}
    </Table>
  );
}
export const TableWidth = {
  date: "w-[8%] text-start font-semibold",
  time: "w-[6%] text-",
  logo: "w-[5%] text-center font-semibold",
  account_no: "w-[10%] text-start font-semibold",
  account_name: "w-[19%] text-start font-semibold",
  currency: "w-[8%] text-center font-semibold",
  debit: "w-[6%] text-end font-semibold",
  credit: "w-[6%] text-end font-semibold",
  description: "w-[30%] text-start font-semibold",
  balance_after: "w-[10%] text-end font-semibold",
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
      className={`overflow-x-auto items-center align-bottom p-1 ${className}`}
      colSpan={colSpan}
      rowSpan={rowSpan}
    >
      {children}
    </TableHead>
  );
}
