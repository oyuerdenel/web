"use client";

import { ExchangeRate } from "@/lib/data/types";
import { useFormatter, useTranslations } from "next-intl";
import { processResponse } from "@/lib/utils/client";
import { fetchExchangeRates } from "@/actions/public";
import { Key, useEffect, useState } from "react";
import { Tab, Tabs } from "@heroui/react";
import NumberInput from "../atom/number-input";
import { LOCAL_CURR } from "@/global";
import CurrencyFlag from "../atom/curr-flag";
import SidebarRateTable from "../atom/sidebar-rate-table";
import ExchangeRateTable from "../atom/exchange-rate-table";
import { Input } from "../atom";

export default function ExchangesRates({
  exrates,
  sidebar = false,
}: {
  exrates?: Array<ExchangeRate>;
  sidebar?: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [rates, setRates] = useState([] as ExchangeRate[]);
  const [tab, setTab] = useState("cash");
  const [todayDate, setTodayDate] = useState("" as string | undefined)
  const [selectedCurrency, setSelectedCurrency] = useState<
    ExchangeRate | undefined
  >(undefined);
  useEffect(() => {
    if (!exrates) {
      setLoading(true);
      fetchExchangeRates()
        .then((rsp) => {
          setRates(processResponse(rsp));
        })
        .catch((e) => {
          // console.log("fetchExchangeRates error: ", e);
        })
        .finally(() => setLoading(false));
    } else {
      setRates(exrates);
    }
    // eslint-disable-next-line

    const today = new Date().toLocaleDateString("mn-MN");
    setTodayDate(today);
  }, []);

  const t = useTranslations("global.exrates");
  return (
    <div>
      {sidebar ? (
        <>
          <div className="flex">
            <Tabs
              onSelectionChange={(key: Key) => {
                setTab(key as string);
              }}
            >
              <Tab key="cash" title={t("cash")} />
              <Tab key="non-cash" title={t("non-cash")} />
            </Tabs>
            <div className="flex-1 border border-content2 text-center ml-24 pt-2 bg-content2">{todayDate}</div>
          </div>
          <SidebarRateTable
            loading={loading}
            rates={rates}
            setSelectedCurrency={setSelectedCurrency}
            selectedCurrency={selectedCurrency}
            tab={tab}
          />
        </>
      ) : (
        <>
          <ExchangeRateTable
            rates={rates}
            selectedCurrency={selectedCurrency}
            loading={loading}
            setSelectedCurrency={setSelectedCurrency}
          />
          <Tabs
            className="mb-md"
            onSelectionChange={(key: Key) => {
              setTab(key as string);
            }}
          >
            <Tab key="cash" title={t("cash")} />
            <Tab key="non-cash" title={t("non-cash")} />
          </Tabs>
        </>
      )}
      <Calc tab={tab} rate={selectedCurrency} sidebar={sidebar} />
    </div>
  );
}

function Calc({ tab, rate, sidebar = false }: { tab: string; rate: ExchangeRate | undefined, sidebar?: boolean }) {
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

  const [sellMNT, setSellMNT] = useState(0 as number | undefined);
  const [buyMNT, setBuyMNT] = useState(0 as number | undefined);
  const [sellCur, setSellCur] = useState(0 as number | undefined);
  const [buyCur, setBuyCur] = useState(0 as number | undefined);

  useEffect(() => {
    if (lastEntered == "mnt") {
      handleChangeMNT(sellMNT);
    } else if (lastEntered == "cur") {
      handleChangeCur(sellCur);
    } else {
      setSellCur(0);
      setBuyCur(0);
      setSellMNT(0);
      setBuyMNT(0);
    }
    // eslint-disable-next-line
  }, [rate, tab]);

  const [lastEntered, setLastEntered] = useState(null as string | null);

  const handleChangeMNT = (value: number | undefined) => {
    setSellMNT(value);
    setBuyMNT(value);
    setLastEntered("mnt");

    value = !value ? 0 : value;
    if (value == 0 && sellRate == 0) setSellCur(0);
    else setSellCur(value / sellRate);

    if (value == 0 && buyRate == 0) setBuyCur(0);
    else setBuyCur(value / buyRate);
  };
  const handleChangeCur = (value: number | undefined) => {
    setSellCur(value);
    setBuyCur(value);
    setLastEntered("cur");

    value = value == undefined ? 0 : value;
    setSellMNT(value * sellRate);
    setBuyMNT(value * buyRate);
  };
  return (
    <div className="flex flex-col gap-sm">
      <div className={`flex flex-row items-stretch gap-sm`}>
        <div className="flex flex-col self-stretch justify-stretch gap-sm">
          <div className="flex items-center h-1/2 justify-end">{t("buy")}</div>
          <div className="flex items-center h-1/2 justify-end">{t("sell")}</div>
        </div>
        <div className="flex flex-col gap-sm">
          <div>
            <NumberInput
              startContent={sidebar ? undefined : <CurrencyFlag currCode={"MNT"} />}
              classNames={{ input: "text-end" }}
              value={sellMNT}
              onValueChange={handleChangeMNT}
              endContent={
                <div className="pointer-events-none flex items-center">
                  <span className="text-default-600 text-small text-nowrap">
                    {LOCAL_CURR}
                  </span>
                </div>
              }
            />
          </div>
          <div>
            <NumberInput
              startContent={sidebar ? undefined : <CurrencyFlag currCode={"MNT"} />}
              classNames={{ input: "text-end" }}
              value={buyMNT}
              onValueChange={handleChangeMNT}
              endContent={
                <div className="pointer-events-none flex items-center">
                  <span className="text-default-600 text-small text-nowrap">
                    {LOCAL_CURR}
                  </span>
                </div>
              }
            />
          </div>
        </div>
        <div className="flex flex-col gap-sm">
          <div className="h-full flex items-center">÷</div>
        </div>
        <div className="flex flex-col gap-sm">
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
        <div className="flex flex-col gap-sm">
          <div>
            <NumberInput
              startContent={
                rate?.curr_code && !sidebar ? (
                  <CurrencyFlag currCode={rate?.curr_code} />
                ) : undefined
              }
              classNames={{ input: "text-end" }}
              value={sellCur}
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
            <NumberInput
              startContent={
                rate?.curr_code && !sidebar ? (
                  <CurrencyFlag currCode={rate?.curr_code} />
                ) : undefined
              }
              classNames={{ input: "text-end" }}
              value={buyCur}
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
    </div>
  );
}
