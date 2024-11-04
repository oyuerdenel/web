import { TableHead, Table, TableRow, TableHeader } from "@/components/ui/table";
import { useTranslations } from "next-intl";
import { ReactNode } from "react";

export default function CorpTransactionsTable({
  children,
  hasActions = false,
}: {
  children?: ReactNode;
  hasActions?: boolean;
}) {
  const t = useTranslations("transfer");
  return (
    <div className="min-h-32 w-full overflow-x-auto flex-0 shrink-1 whitespace-nowrap border rounded border-content3 self-start">
      <Table className="w-full">
        <TableHeader>
          <TableRow>
            <TableHead>{t("date")}</TableHead>
            <TableHead>{t("from")}</TableHead>
            <TableHead>{t("to")}</TableHead>
            <TableHead>
              {t("name")}/{t("description")}
            </TableHead>
            <TableHead className="text-end">{t("amount")}</TableHead>
            <TableHead>{t("txn-status")}</TableHead>
            {hasActions && <TableHead></TableHead>}
          </TableRow>
        </TableHeader>
        {children}
      </Table>
    </div>
  );
}
