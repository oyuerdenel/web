import { TableHead, Table, TableRow, TableHeader } from "@/components/ui/table";
import { useTranslations } from "next-intl";
import { ReactNode } from "react";

interface InvoiceTableProps {
  children?: ReactNode;
  type?: 'received' | 'sent';
}
export default function InvoiceTable({
  children,
  type = 'received'
}: InvoiceTableProps) {
  const t = useTranslations("transfer");
  const t_invoice = useTranslations("paymentRequest");

  return (
    <div className="min-h-32 w-full overflow-x-auto flex-0 shrink-1 whitespace-nowrap border rounded border-content3 self-start">
      <Table className="w-full">
        <TableHeader>
          <TableRow>
            <TableHead>Дансны дугаар</TableHead>
            {type === 'received' ? (
              <>
                <TableHead>{t_invoice("biller")}</TableHead>
                <TableHead>{t("bank")}</TableHead>
                <TableHead>Нэхэмжлэгчийн данс</TableHead>
                {/* <TableHead>{t("purpose")}</TableHead> */}

              </>
            ) : (
              <>
                <TableHead>Хүлээн авагчийн нэр</TableHead>
                <TableHead>Хүлээн авагчийн банк</TableHead>
                <TableHead>Хүлээн авагчийн данс</TableHead>
                
              </>

            )}
            <TableHead>{t_invoice("amount")}</TableHead>
            <TableHead>{t_invoice("sent-date")}</TableHead>
            <TableHead>{t_invoice("time-remaining")}</TableHead>
            <TableHead>{type === "sent" && "Гүйлгээний утга"}</TableHead>
            <TableHead>{t_invoice("status")}</TableHead>
            
            <TableHead></TableHead>

          </TableRow>
        </TableHeader>
        {children}
      </Table>
    </div>
  );
}
