import { Table, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { NAV_BAR_HEIGHT } from "@/global";
import { cn } from "@/lib/tailwindUtils";

export default function StatementHeader({
  className,
  showFrom = false,
  children,
}: {
  className?: string;
  showFrom?: boolean;
  children: React.ReactNode;
}) {
  const t = useTranslations("statement");
  return (
    <Table className={className}>
      <TableHeader className={`sticky top-[${NAV_BAR_HEIGHT}px]`}>
        <TableRow>
          <Head>{t("date")}</Head>
          {showFrom && (
            <Head>
              {t("account")}
            </Head>
          )}
          <Head>
            {t("account-transferred")}
          </Head>
          <Head w_auto={false}>{t("description")}</Head>
          <Head>{t("currency")}</Head>
          <Head align="end">{t("income")}</Head>
          <Head align="end">{t("expense")}</Head>
          <Head align="end">{t("balance")}</Head>
        </TableRow>
      </TableHeader>
      {children}
    </Table>
  );
}
export function Head({
  className,
  children,
  w_auto = true,
  align = "start",
  ...props
} : {
  className?: string;
  children?: ReactNode;
  w_auto?: boolean;
  align?: "start" | "center" | "end";
}) {
  return (
    <TableHead
      className={cn(
        "overflow-x-auto items-center font-semibold align-bottom",
        w_auto && "w-auto",
        align === "start" && "text-start",
        align === "center" && "text-center",
        align === "end" && "text-end",
        className
      )}
      {...props}
    >
      {children}
    </TableHead>
  );
}

export function Cell({
  children,
  className,
  w_auto = true,
  bold = false,
  cellAlign = "start",
  ...props
}: CellProps) {
  return (
    <TableCell
      className={cn(
        className,
        w_auto && "w-auto",
        cellAlign === "end" && "text-end",
        cellAlign === "center" && "text-center",
        cellAlign === "start" && "text-start",
        bold ? "font-semibold" : "font-medium"
      )}
      {...props}
    >
      {children}
    </TableCell>
  );
}
interface CellProps
  extends React.TdHTMLAttributes<HTMLTableCellElement> {
  w_auto?: boolean;
  bold?: boolean;
  cellAlign?: "start" | "center" | "end";
}

