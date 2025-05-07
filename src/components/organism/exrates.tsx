"use client";

import { ExchangeRate } from "@/lib/data/types";
import { useFormatter, useTranslations } from "next-intl";
import { processResponse } from "@/lib/utils/client";
import { fetchExchangeRates } from "@/actions/public";
import { Key, useEffect, useState } from "react";
import { Input, Tab, Tabs } from "@heroui/react";
import { toNumber } from "@/lib/utils";
import MoneySpan from "../atom/money-span";

export default function ExchangesRates({
  exrates,
}: {
  exrates?: Array<ExchangeRate>;
}) {
  const [rates, setRates] = useState([] as ExchangeRate[]);
  const [tab, setTab] = useState("cash");
  const [selectedCurrency, setSelectedCurrency] = useState(
    null as ExchangeRate | null
  );

  useEffect(() => {
    if (!exrates) {
      fetchExchangeRates()
        .then((rsp) => {
          setRates(processResponse(rsp));
        })
        .catch(e => {
          // console.log("fetchExchangeRates error: ", e);
        });
    } else {
      setRates(exrates);
    }
    // eslint-disable-next-line
  }, []);
  const t = useTranslations("global.exrates");
  return (
    <>
      <Tabs
        onSelectionChange={(key: Key) => {
          setTab(key as string);
        }}
      >
        <Tab key="cash" title={t("cash")} />
        <Tab key="non-cash" title={t("non-cash")} />
      </Tabs>
      <table className="border-separate">
        <thead>
          <tr>
            <th className="p-2">{t("currency")}</th>
            <th className="p-2">{t("mongol-bank")}</th>
            <th className="p-2">{t("buy")}</th>
            <th className="p-2">{t("sell")}</th>
          </tr>
        </thead>
        <tbody>
          {rates.map((rate) => (
            <tr
              key={rate.curr_code}
              onClick={() => setSelectedCurrency(rate)}
              className="group"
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
              <td className="p-2 group-hover:bg-content3 group-hover:text-default-900">{rate.curr_code}</td>
              <NumTd>{rate.mongolbank}</NumTd>
              <NumTd>{tab === "cash" ? rate.cash_buy : rate.trans_buy}</NumTd>
              <NumTd>{tab === "cash" ? rate.cash_sell : rate.trans_sell}</NumTd>
            </tr>
          ))}
        </tbody>
      </table>
      <Calc tab={tab} rate={selectedCurrency} />
    </>
  );
}

function Calc({ tab, rate }: { tab: string; rate: ExchangeRate | null }) {
  const t = useTranslations("global.exrates");
  const format = useFormatter();
  const formatter = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const buyRate = rate
    ? tab === "cash"
      ? rate?.cash_buy
      : rate?.trans_buy
    : 1;
  const sellRate = rate
    ? tab === "cash"
      ? rate?.cash_sell
      : rate?.trans_sell
    : 1;

  useEffect(() => {
    if (lastEntered == "mnt") {
      handleChangeMNT(sellMNT);
    } else if (lastEntered == "cur") {
      handleChangeCur(sellCur);
    } else {
      setSellCur("0");
      setBuyCur("0");
      setSellMNT("0");
      setBuyMNT("0");
    }
    // eslint-disable-next-line
  }, [rate, tab]);

  const [lastEntered, setLastEntered] = useState(null as string | null);

  const [sellMNT, setSellMNT] = useState("0");
  const [buyMNT, setBuyMNT] = useState("0");
  const [sellCur, setSellCur] = useState("0");
  const [buyCur, setBuyCur] = useState("0");

  const handleChangeMNT = (value: string) => {
    value = value
      .replaceAll(/[^0-9.,']/g, '')
    setSellMNT(value);
    setBuyMNT(value);
    setLastEntered("mnt");

    value = value.replaceAll(",", "");
    value = value == "" ? "0" : value;
    if (value == "0" && sellRate == 0) setSellCur("");
    else setSellCur(formatter.format(+value / sellRate));

    if (value == "0" && buyRate == 0) setBuyCur("");
    else setBuyCur(formatter.format(+value / buyRate));
  };
  const handleChangeCur = (value: string) => {
    value = value
      .replaceAll(/[^0-9.,']/g, '')
    setSellCur(value);
    setBuyCur(value);
    setLastEntered("cur");

    value = value.replaceAll(",", "");
    value = value == "" ? "0" : value;
    setSellMNT(formatter.format(+value * sellRate));
    setBuyMNT(formatter.format(+value * buyRate));
  };

  return (
    <div className="flex flex-row items-stretch">
      <div className="flex flex-col self-stretch justify-stretch">
        <div className="flex items-center h-1/2">{t("buy")}</div>
        <div className="flex items-center h-1/2">{t("sell")}</div>
      </div>
      <div className="flex flex-col">
        <div>
          <Input
            classNames={{ input: "text-end" }}
            value={
              format.number(toNumber(sellMNT), {
                maximumFractionDigits: 2,
              }) + (sellMNT.endsWith(".") ? "." : "") + (sellMNT.endsWith(".0") ? ".0" : "")
            }
            onValueChange={handleChangeMNT}
            endContent={
              <div className="pointer-events-none flex items-center">
                <span className="text-default-600 text-small text-nowrap">
                  MNT
                </span>
              </div>
            }
          />
        </div>
        <div>
          <Input
            classNames={{ input: "text-end" }}
            value={
              format.number(toNumber(buyMNT), {
                maximumFractionDigits: 2,
              }) + (buyMNT.endsWith(".") ? "." : "") + (buyMNT.endsWith(".0") ? ".0" : "")
            }
            onValueChange={handleChangeMNT}
            endContent={
              <div className="pointer-events-none flex items-center">
                <span className="text-default-600 text-small text-nowrap">
                  MNT
                </span>
              </div>
            }
          />
        </div>
      </div>
      <div className="flex flex-col">
        <div className="h-full flex items-center">÷</div>
      </div>
      <div className="flex flex-col">
        <Input
          classNames={{ input: "text-end w-[3.1rem]" }}
          isDisabled
          value={
            rate
              ? formatter.format(
                tab === "cash" ? rate.cash_buy : rate.trans_buy
              )
              : ""
          }
        />
        <Input
          classNames={{ input: "text-end w-[3.1rem]" }}
          isDisabled
          value={
            rate
              ? formatter.format(
                tab === "cash" ? rate.cash_sell : rate.trans_sell
              )
              : ""
          }
        />
      </div>
      <div className="flex flex-col">
        <div className="h-full flex items-center">=</div>
      </div>
      <div className="flex flex-col">
        <div>
          <Input
            classNames={{ input: "text-end" }}
            value={
              format.number(toNumber(sellCur), {
                maximumFractionDigits: 2,
              }) + (sellCur.endsWith(".") ? "." : "") + (sellCur.endsWith(".0") ? ".0" : "")
            }
            onValueChange={handleChangeCur}
            endContent={
              rate?.curr_code && (
                <div className="pointer-events-none flex items-center">
                  <span className="text-default-600 text-small text-nowrap">
                    {rate?.curr_code}
                  </span>
                </div>
              )
            }
          />
        </div>
        <div>
          <Input
            classNames={{ input: "text-end" }}
            value={
              format.number(toNumber(buyCur), {
                maximumFractionDigits: 2,
              }) + (buyCur.endsWith(".") ? "." : "") + (buyCur.endsWith(".0") ? ".0" : "")
            }
            onValueChange={handleChangeCur}
            endContent={
              rate?.curr_code && (
                <div className="pointer-events-none flex items-center">
                  <span className="text-default-600 text-small text-nowrap">
                    {rate?.curr_code}
                  </span>
                </div>
              )
            }
          />
        </div>
      </div>
    </div>
  );
}

function NumTd({
  children,
  curr = "MNT",
}: {
  children: number;
  curr?: string;
}) {
  if (children === 0)
    return <td className="text-right group-hover:bg-content3 group-hover:text-default-900">-</td>;
  return (
    <td className="text-right p-2 group-hover:bg-content3 group-hover:text-default-900">
      <MoneySpan currency="₮">{children}</MoneySpan>
    </td>
  );
}
