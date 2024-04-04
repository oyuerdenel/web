import { ExchangeRate } from "@/lib/data/types";
import { useTranslations } from "next-intl";
import SidebarItem from "./sidebar-item";

export default function ExchangesRates({
  exrates,
}: {
  exrates: Array<ExchangeRate>;
}) {
  const t = useTranslations("global.exrates");
  return (
    <SidebarItem title={t("exchange-rates")}>
      <table className="border-separate border-spacing-1">
        <thead>
          <tr>
            <th rowSpan={2}>{t("currency")}</th>
            <th rowSpan={2}>{t("mongol-bank")}</th>
            <th colSpan={2}>{t("cash")}</th>
            <th colSpan={2}>{t("non-cash")}</th>
          </tr>
          <tr>
            <th>{t("buy")}</th>
            <th>{t("sell")}</th>
            <th>{t("buy")}</th>
            <th>{t("sell")}</th>
          </tr>
        </thead>
        <tbody>
          {exrates.map((rate) => (
            <tr key={rate.curr_code}>
              <td>{rate.curr_code}</td>
              <NumTd>{rate.mongolbank}</NumTd>
              <NumTd>{rate.cash_buy}</NumTd>
              <NumTd>{rate.cash_sell}</NumTd>
              <NumTd>{rate.trans_buy}</NumTd>
              <NumTd>{rate.trans_sell}</NumTd>
            </tr>
          ))}
        </tbody>
      </table>
    </SidebarItem>
  );
}

function NumTd({
  children,
  curr = "MNT",
}: {
  children: number;
  curr?: string;
}) {
  if (children === 0) return <td className="text-right">-</td>;
  const formatter = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
  });
  return <td className="text-right">{formatter.format(children)}₮</td>;
}
