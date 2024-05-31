"use client";

import { ExchangeRate } from "@/lib/data/types";
import { useTranslations } from "next-intl";
import SidebarItem from "./sidebar-item";
import { processResponse } from "@/lib/utils/client";
import { fetchExchangeRates } from "@/actions/public";
import { useEffect, useState } from "react";

export default function ExchangesRates({
  exrates,
}: {
  exrates?: Array<ExchangeRate>;
}) {
  const [rates, setRates] = useState([] as ExchangeRate[]);

  useEffect(() => {
    if (!exrates) {
      fetchExchangeRates().then((rsp) => {
        setRates(processResponse(rsp));
      });
    } else {
      setRates(exrates);
    }
  }, []);
  const t = useTranslations("global.exrates");
  return (
    <table className="border-separate border-spacing-1">
      <thead>
        <tr>
          <th rowSpan={2} className="text-sm">{t("currency")}</th>
          <th rowSpan={2} className="text-sm">{t("mongol-bank")}</th>
          <th colSpan={2} className="text-sm">{t("cash")}</th>
          <th colSpan={2} className="text-sm">{t("non-cash")}</th>
        </tr>
        <tr>
          <th className="text-sm">{t("buy")}</th>
          <th className="text-sm">{t("sell")}</th>
          <th className="text-sm">{t("buy")}</th>
          <th className="text-sm">{t("sell")}</th>
        </tr>
      </thead>
      <tbody>
        {rates.map((rate) => (
          <tr key={rate.curr_code}>
            <td className="text-sm">{rate.curr_code}</td>
            <NumTd>{rate.mongolbank}</NumTd>
            <NumTd>{rate.cash_buy}</NumTd>
            <NumTd>{rate.cash_sell}</NumTd>
            <NumTd>{rate.trans_buy}</NumTd>
            <NumTd>{rate.trans_sell}</NumTd>
          </tr>
        ))}
      </tbody>
    </table>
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
  return <td className="text-right text-sm">{formatter.format(children)}₮</td>;
}
