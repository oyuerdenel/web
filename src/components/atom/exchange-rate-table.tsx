import { ExchangeRate } from "@/lib/data/types";
import { useTranslations } from "next-intl";
import {
  Table,
  TableBody,
  TableCell,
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
            <TableCell className="border-r-1" rowSpan={2}>
              {t("currency")}
            </TableCell>
            <TableCell className="p-2 border-r-1 text-center" rowSpan={2}>
              {t("mongol-bank")}
            </TableCell>
            <TableCell className="p-2 border-r-1 text-center" colSpan={2}>
              {t("cash")}
            </TableCell>
            <TableCell className="p-2 text-center" colSpan={2}>
              {t("non-cash")}
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="p-2 border-r-1 text-end">
              {t("buy")}
            </TableCell>
            <TableCell className="p-2 border-r-1 text-end">
              {t("sell")}
            </TableCell>
            <TableCell className="p-2 border-r-1 text-end">
              {t("buy")}
            </TableCell>
            <TableCell className="p-2 text-end">{t("sell")}</TableCell>
          </TableRow>
        </TableHeader>
        {loading ? (
          <TableSkeleton />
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
  return Array.from({ length: 6 }).map((v, i) => (
    <TableRow key={i}>
      {Array.from({ length: sidebar ? 4 : 6 }).map((v, j) => (
        <TableCell key={j}>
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
  if (children === 0)
    return (
      <td
        className={`text-right group-hover:bg-content3 group-hover:text-default-900 ${className}`}
      >
        -
      </td>
    );
  return (
    <TableCell
      className={`text-right p-2 group-hover:bg-content3 group-hover:text-default-900 ${className}`}
    >
      <MoneySpan currency="₮">{children}</MoneySpan>
    </TableCell>
  );
}
