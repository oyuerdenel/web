import { TableHead, Table, TableRow, TableHeader } from "@/components/ui/table";
import { useTranslations } from "next-intl";
import { ReactNode } from "react";

export default function CorpTransactionsTable({
  children,
}: {
  children?: ReactNode;
}) {
  const t = useTranslations("transfer");
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t("date")}</TableHead>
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
