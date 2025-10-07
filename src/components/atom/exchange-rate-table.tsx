import { ExchangeRate } from "@/lib/data/types";
import { useTranslations } from "next-intl";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import CurrencyFlag from "./curr-flag";
import { Skeleton } from "@heroui/react";
import { LOCAL_CURR } from "@/global";
import MoneySpan from "./money-span";

export default function ExchangeRateTable({
  loading = false,
  rates,
  setSelectedCurrency,
  selectedCurrency,
}: {
  loading?: boolean;
  rates?: ExchangeRate[];
  setSelectedCurrency: (rate: ExchangeRate) => void;
  selectedCurrency?: ExchangeRate;
}) {
  const t = useTranslations("global.exrates");
  return (
    <div className="pr-lg">
      <Table className={"border-collapse mb-lg w-full border-1"}>
        <TableHeader>
          <TableRow>
            <TableHead className="border-r-1" rowSpan={2}>
              {t("currency")}
            </TableHead>
            <TableHead className="p-2 border-r-1 text-center" rowSpan={2}>
              {t("mongol-bank")}
            </TableHead>
            <TableHead className="p-2 border-r-1 text-center" colSpan={2}>
              {t("cash")}
            </TableHead>
            <TableHead className="p-2 text-center" colSpan={2}>
              {t("non-cash")}
            </TableHead>
          </TableRow>
          <TableRow>
            <TableHead className="p-2 border-r-1 text-end">
              {t("buy")}
            </TableHead>
            <TableHead className="p-2 border-r-1 text-end">
              {t("sell")}
            </TableHead>
            <TableHead className="p-2 border-r-1 text-end">
              {t("buy")}
            </TableHead>
            <TableHead className="p-2 text-end">{t("sell")}</TableHead>
          </TableRow>
        </TableHeader>
        {loading ? (
          <TableBody>
            <TableSkeleton />
          </TableBody>
        ) : (
          <TableBody>
            {rates?.map((rate) => (
              <TableRow
                key={rate.curr_code}
                onClick={() => setSelectedCurrency(rate)}
                className={`group`}
                style={{
                  backgroundColor:
                    selectedCurrency?.curr_code === rate.curr_code
                      ? "hsl(var(--bogd-primary))"
                      : "transparent",
                  color:
                    selectedCurrency?.curr_code === rate.curr_code
                      ? "hsl(var(--bogd-background))"
                      : "",
                  cursor: "pointer",
                }}
              >
                <TableCell
                  className={
                    "p-2 group-hover:bg-content3 group-hover:text-default-900 flex felx-row items-center gap-sm border-r-1"
                  }
                >
                  <CurrencyFlag currCode={rate.curr_code} />
                  <p>{rate.curr_code}</p>
                </TableCell>
                <NumTd className="border-r-1">{rate.mongolbank}</NumTd>
                <NumTd className="border-r-1">{rate.cash_buy}</NumTd>
                <NumTd className="border-r-1">{rate.cash_sell}</NumTd>
                <NumTd className="border-r-1">{rate.trans_buy}</NumTd>
                <NumTd>{rate.trans_sell}</NumTd>
              </TableRow>
            ))}
          </TableBody>
        )}
      </Table>
    </div>
  );
}
export function TableSkeleton({ sidebar }: { sidebar?: boolean }) {
  return Array.from({ length: 6 }).map((_, i) => (
    <TableRow key={`skeleton-row-${i}`}>
      {Array.from({ length: sidebar ? 4 : 6 }).map((_, j) => (
        <TableCell key={`skeleton-cell-${i}-${j}`}>
          <Skeleton className="h-4 rounded before:border-t-0 w-5/6" />
        </TableCell>
      ))}
    </TableRow>
  ));
}
export function NumTd({
  className,
  children,
  curr = LOCAL_CURR,
}: {
  className?: string;
  children: number;
  curr?: string;
}) {
  return (
    <TableCell
      className={`text-right p-2 group-hover:bg-content3 group-hover:text-default-900 ${className}`}
    >
      {children === 0 ? "-" : <MoneySpan currency="₮">{children}</MoneySpan>}
    </TableCell>
  );
}
