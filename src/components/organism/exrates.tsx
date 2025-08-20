"use client";

import { ExchangeRate } from "@/lib/data/types";
import { useFormatter, useTranslations } from "next-intl";
import { processResponse } from "@/lib/utils/client";
import { fetchExchangeRates } from "@/actions/public";
import { Key, useEffect, useState } from "react";
import { Image, Input, Skeleton, Tab, Tabs } from "@heroui/react";
import MoneySpan from "../atom/money-span";
import NumberInput from "../atom/number-input";
import { LOCAL_CURR } from "@/global";
import CurrencyFlag from "../atom/curr-flag";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";

export default function ExchangesRates({
  exrates,
  sidebar = false,
}: {
  exrates?: Array<ExchangeRate>;
  sidebar?: boolean;
}) {
  const [loader, setLoader] = useState(false);
  const [rates, setRates] = useState([] as ExchangeRate[]);
  const [tab, setTab] = useState("cash");
  const [selectedCurrency, setSelectedCurrency] = useState(
    null as ExchangeRate | null
  );
  useEffect(() => {
    if (!exrates) {
      setLoader(true);
      fetchExchangeRates()
        .then((rsp) => {
          setRates(processResponse(rsp));
        })
        .catch((e) => {
          // console.log("fetchExchangeRates error: ", e);
        })
        .finally(() => setLoader(false));
    } else {
      setRates(exrates);
    }
    // eslint-disable-next-line
  }, []);
  const t = useTranslations("global.exrates");
  return (
    <div>
      {sidebar ?
        <>
          <Tabs
            onSelectionChange={(key: Key) => {
              setTab(key as string);
            }}
          >
            <Tab key="cash" title={t("cash")} />
            <Tab key="non-cash" title={t("non-cash")} />
          </Tabs>
          <TableSideBar
            loader={loader}
            rates={rates}
            setSelectedCurrency={setSelectedCurrency}
            selectedCurrency={selectedCurrency}
            tab={tab}
          />
        </>
        :
        <>
          <TableCurr
            rates={rates}
            selectedCurrency={selectedCurrency}
            loading={loader}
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
      }
      <Calc
        tab={tab}
        rate={selectedCurrency}
      />
    </div>
  );
}

function Calc({
  tab,
  rate,
}: {
  tab: string;
  rate: ExchangeRate | null;
}) {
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
              startContent={<CurrencyFlag currCode={"MNT"} />}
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
              startContent={<CurrencyFlag currCode={"MNT"} />}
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
                rate?.curr_code ? (
                  <CurrencyFlag currCode={rate?.curr_code} />
                ) : null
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
                rate?.curr_code ? (
                  <CurrencyFlag currCode={rate?.curr_code} />
                ) : null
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

function NumTd({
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
function TableSkeleton({ sidebar }: { sidebar?: boolean }) {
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
function TableCurr({
  rates,
  loading,
  setSelectedCurrency,
  selectedCurrency,
}: {
  rates?: ExchangeRate[];
  loading?: boolean;
  setSelectedCurrency: (rate: ExchangeRate) => void;
  selectedCurrency?: ExchangeRate | null;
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
            <TableCell className="p-2 border-r-1 text-end">{t("buy")}</TableCell>
            <TableCell className="p-2 border-r-1 text-end">{t("sell")}</TableCell>
            <TableCell className="p-2 border-r-1 text-end">{t("buy")}</TableCell>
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
function TableSideBar({
  loader,
  rates,
  setSelectedCurrency,
  selectedCurrency,
  tab,
}: {
  loader: boolean;
  rates: ExchangeRate[];
  setSelectedCurrency: (rate: ExchangeRate) => void;
  selectedCurrency?: ExchangeRate | null;
  tab: string;
}) {
  const t = useTranslations("global.exrates");
  return (
    <Table className={"border-collapse mb-lg"}>
      <thead>
        <tr>
          <th className="p-2" rowSpan={2}>
            {t("currency")}
          </th>
          <th className="p-2">{t("mongol-bank")}</th>
          <th className="p-2">{t("buy")}</th>
          <th className="p-2">{t("sell")}</th>
        </tr>
      </thead>
      {loader ? (
        <TableSkeleton sidebar={true} />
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
