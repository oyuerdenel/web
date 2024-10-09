import { TableHead, Table, TableRow, TableHeader } from "@/components/ui/table";
import { getTranslations } from "next-intl/server";
import { ReactNode } from "react";

export default async function CorpTransactionsTable({
  children,
}: {
  children?: ReactNode;
}) {
  const t = await getTranslations("transfer");
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("from")}</TableHead>
          <TableHead>{t("to")}</TableHead>
          <TableHead>{t("amount")}</TableHead>
          <TableHead>{t("description")}</TableHead>
          <TableHead>{t("txn-status")}</TableHead>
          <TableHead></TableHead>
        </TableRow>
      </TableHeader>
      {children}
    </Table>
  );
}
