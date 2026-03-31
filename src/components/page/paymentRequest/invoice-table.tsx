import { TableHead, Table, TableRow, TableHeader } from "@/components/ui/table";
import { useTranslations } from "next-intl";
import { ReactNode } from "react";

export default function InvoiceTable({
  children,
//   hasActions = false,
}: {
  children?: ReactNode;
//   hasActions?: boolean;
}) {
//   const t = useTranslations("transfer");
  return (
    <div className="min-h-32 w-full overflow-x-auto flex-0 shrink-1 whitespace-nowrap border rounded border-content3 self-start">
      <Table className="w-full">
        <TableHeader>
          <TableRow>
            <TableHead>Нэхэмжлэгч</TableHead>
            <TableHead>Банк</TableHead>
            <TableHead>Дансны дугаар</TableHead>
            <TableHead>Дүн</TableHead>
            <TableHead>Зориулалт</TableHead>
            <TableHead>Илгээсэн огноо</TableHead>
            <TableHead>Хугацаа үлдсэн</TableHead>
            <TableHead>Төлөв</TableHead>
            <TableHead></TableHead>
            {/* {hasActions && <TableHead></TableHead>} */}
          </TableRow>
        </TableHeader>
        {children}
      </Table>
    </div>
  );
}
