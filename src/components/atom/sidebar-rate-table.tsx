import { ExchangeRate } from "@/lib/data/types";
import { useTranslations } from "next-intl";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { NumTd, TableSkeleton } from "./exchange-rate-table";
import CurrencyFlag from "./curr-flag";
export default function SidebarRateTable({
  loading = false,
  rates,
  setSelectedCurrency,
  selectedCurrency,
  tab,
}: {
  loading: boolean;
  rates: ExchangeRate[];
  setSelectedCurrency: (rate: ExchangeRate) => void;
  selectedCurrency?: ExchangeRate;
  tab: string;
}) {
  const t = useTranslations("global.exrates");
  return (
    <Table className={"border-collapse my-lg"}>
      <TableHeader className="border-b-0 bg-transparent">
        <TableRow className="!border-b-0">
          <TableHead  className="p-2 font-semibold" rowSpan={2}>
            {t("currency")}
          </TableHead >
          <TableHead  className="p-2 font-semibold">{t("mongol-bank")}</TableHead >
          <TableHead  className="p-2 font-semibold">{t("buy")}</TableHead >
          <TableHead  className="p-2 font-semibold">{t("sell")}</TableHead >
        </TableRow>
      </TableHeader>
      {loading ? (
        <TableBody>
          <TableSkeleton sidebar={true} />
        </TableBody>
      ) : (
        <TableBody>
          {rates?.map((rate) => (
            <TableRow
              key={rate.curr_code}
              onClick={() => setSelectedCurrency(rate)}
              className={`group border-0`}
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
                className={`p-2 group-hover:bg-content3 group-hover:text-default-900 flex felx-row items-center gap-sm`}
              >
                <CurrencyFlag currCode={rate.curr_code} />
                <p>{rate.curr_code}</p>
              </TableCell>
              <NumTd>{rate.mongolbank}</NumTd>
              <NumTd>{tab === "cash" ? rate.cash_buy : rate.trans_buy}</NumTd>
              <NumTd>{tab === "cash" ? rate.cash_sell : rate.trans_sell}</NumTd>
            </TableRow>
          ))}
        </TableBody>
      )}
    </Table>
  );
}
