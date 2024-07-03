import { TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useTranslations } from "next-intl";
import { ReactNode } from "react";

export default function PaymentsHeader({ children }: { children: ReactNode }) {
  const t = useTranslations("bpay");

  return (
    <TableHeader>
      <TableRow>
        <TableHead className="pr-0 p-0">{children}</TableHead>
        <TableHead colSpan={2}>{t("name")}</TableHead>
        <TableHead>{t("customer-name")}</TableHead>
        <TableHead>{t("date")}</TableHead>
        <TableHead className="text-right">{t("bill")}</TableHead>
        <TableHead className="text-right">{t("undue-loss")}</TableHead>
        <TableHead className="text-right">{t("invoiced")}</TableHead>
        <TableHead className="text-right">{t("total-bill")}</TableHead>
      </TableRow>
    </TableHeader>
  );
}
