import { TableHead, Table, TableRow, TableHeader } from "@/components/ui/table";
import { InvoiceType } from "@/lib/data/types";
import { useTranslations } from "next-intl";
import { ReactNode } from "react";

interface InvoiceTableProps {
  children?: ReactNode;
  type: string;
}
export default function InvoiceTable({
  children,
  type
}: InvoiceTableProps) {
  const t = useTranslations("transfer");
  const t_invoice = useTranslations("paymentRequest");

  return (
    <div className="min-h-32 w-full overflow-x-auto flex-0 shrink-1 whitespace-nowrap border rounded border-content3 self-start">
      <Table className="w-full">
        <TableHeader>
          <TableRow>
            <TableHead>{t("account-no")}</TableHead>
            {type === InvoiceType.HISTORY && <TableHead></TableHead>}
            {
              type === InvoiceType.RECEIVED ? (
                <TableHead>{t("vendor")}</TableHead>
              ) : type === InvoiceType.SENT ? (
                <TableHead>{t("receiver")}</TableHead>
              ) : type === InvoiceType.HISTORY ? (
                <TableHead>{t_invoice("related-account")}</TableHead>
              ) : null
            }
            <TableHead>{t_invoice("amount")}</TableHead>
            <TableHead>{t_invoice("sent-date")}</TableHead>
            {type !== InvoiceType.HISTORY && (
              <TableHead>{t_invoice("time-remaining")}</TableHead>
            )}
            <TableHead>{t_invoice("description")}</TableHead>
            <TableHead>{t_invoice("status")}</TableHead>
            {type === InvoiceType.RECEIVED && <TableHead></TableHead>}
          </TableRow>
        </TableHeader>
        {children}
      </Table>
    </div>
  );
}
