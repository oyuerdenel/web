import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ReactNode } from "react";
import { getTranslations } from "next-intl/server";

export default async function StatementHeader({
  children,
}: {
  children: React.ReactNode;
}) {

  const t = await getTranslations("statement");
  return (
    <Table className="border border-foreground-200 my-3">
      <TableHeader className="bg-primary border border-primary">
        <TableRow className="flex border-b-primary">
          <Head className={TableWidth.time}>{t("date")}</Head>
          <Head className={TableWidth.logo}></Head>
          <Head className={TableWidth.account_no}>{t("account-number")}</Head>
          <Head className={TableWidth.account_name}>{t("account-name")}</Head>
          <Head className={TableWidth.currency}>{t("currency")}</Head>
          <Head className={TableWidth.debit}>{t("income")}</Head>
          <Head className={TableWidth.credit}>{t("expense")}</Head>
          <Head className={TableWidth.description}>{t("description")}</Head>
          <Head className={TableWidth.balance_after}>{t("balance")}</Head>
        </TableRow>
      </TableHeader>
      {children}
    </Table>
  );
}
export const TableWidth = {
  date: "basis-[8%] justify-center",
  time: "basis-[6%] justify-center",
  logo: "basis-[5%] justify-center",
  account_no: "basis-[10%] justify-start",
  account_name: "basis-[19%] justify-start",
  currency: "basis-[8%] justify-center",
  debit: "basis-[6%] justify-end",
  credit: "basis-[6%] justify-end",
  description: "basis-[30%] justify-start",
  balance_after: "basis-[10%] justify-end",
};
function Head({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <TableHead
      className={`flex items-center text-white text-sm font-normal ${className}`}
    >
      {children}
    </TableHead>
  );
}
