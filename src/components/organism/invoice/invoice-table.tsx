import { TableHead, Table, TableRow, TableHeader } from "@/components/ui/table";
import { useTranslations } from "next-intl";
import { ReactNode } from "react";

interface InvoiceTableProps {
  children?: ReactNode;
  type: boolean;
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
            {!type ? <TableHead>{t("vendor")}</TableHead> : <TableHead>{t("receiver")}</TableHead>}
            {/* <TableHead>{t("purpose")}</TableHead>  */}

            
            <TableHead>{t_invoice("amount")}</TableHead>
            <TableHead>{t_invoice("sent-date")}</TableHead>
            <TableHead>{t_invoice("time-remaining")}</TableHead>
            <TableHead>{t_invoice("description")}</TableHead>
            <TableHead>{t_invoice("status")}</TableHead>
            
            <TableHead></TableHead>

          </TableRow>
        </TableHeader>
        {children}
      </Table>
    </div>
  );
}
