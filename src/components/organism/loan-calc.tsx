"use client";

import {
  Button,
  cn,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Radio,
  useDisclosure,
} from "@heroui/react";
import { useMemo, useState } from "react";
import {
  Table,
  TableHead,
  TableBody,
  TableHeader,
  TableRow,
  TableCell,
} from "../ui/table";
import { LOCAL_CURR } from "@/global";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Calendar } from "../ui/calendar";
import { mn, enUS } from "date-fns/locale";
import { DayPickerSingleProps } from "react-day-picker";
import NumberInput from "../atom/number-input";
import { Input } from "../atom";
import RadioGroup from "../atom/radio-group";

type Row = {
  idx: number;
  days: number;
  interest: number;
  principal: number;
  payment: number;
  balance: number;
};

const fmtMoney = (n: number) =>
  new Intl.NumberFormat("mn-MN", { maximumFractionDigits: 0 }).format(
    Math.round(n)
  );

const toNumberMN = (s: string) =>
  Number((s || "").toString().replace(/\s|,/g, "") || "0");

// yyyy-mm-dd (local)
const todayISO = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
};

const addMonthsKeepDay = (isoDate: string, months: number) => {
  const d = new Date(isoDate + "T00:00:00");
  const day = d.getUTCDate();
  const m = d.getUTCMonth() + months;
  const y = d.getUTCFullYear();
  const target = new Date(Date.UTC(y, m, 1));
  const lastDay = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)
  ).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));
  return target;
};

const daysBetweenUTC = (a: Date, b: Date) =>
  Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));

function pmt(monthlyRate: number, nper: number, pv: number) {
  if (monthlyRate === 0) return -(pv / nper);
  const r = monthlyRate;
  return -(pv * r) / (1 - Math.pow(1 + r, -nper));
}
export const toNumber = (s: string) => {
  const n = Number((s || "").toString().replace(/\s|,/g, ""));
  return isNaN(n) ? 0 : n;
};

export default function LoanCalc({ sidebar = false }: { sidebar?: boolean }) {
  const current_locale = useLocale();
  var locales = mn;
  if (current_locale == "mn") {
    locales = mn;
  } else {
    locales = enUS;
  }
  const format = useFormatter();
  const t = useTranslations("global.calc");
  // ---- Inputs ----
  const [startDate, setStartDate] = useState<string>(todayISO()); // өнөөдөр
  const [principal, setPrincipal] = useState<number>(0); // анхны утгагүй
  // Хүү синк
  const [annualRate, setAnnualRate] = useState<number>(0); // %
  const [monthlyRatePct, setMonthlyRatePct] = useState<number>(0); // %
  // Хугацаа синк
  const [monthsStr, setMonthsStr] = useState<number>(0); // сар
  const [yearsStr, setYearsStr] = useState<number>(0); // жил

  const [method, setMethod] = useState<"annuity" | "equalPrincipal">("annuity");

  // ---- Derived ----
  const numP = principal;

  // months ← years*12 (хоосон бол 0)
  const n = Math.max(0, Math.round(monthsStr || yearsStr * 12 || 0));

  // annual% ← monthly%*12 (хоёулаа хоосон бол 0)
  const annualPct = annualRate || monthlyRatePct * 12;
  const monthlyPct = monthlyRatePct || annualRate / 12;

  const dailyRate = annualPct / 100 / 365;
  const monthlyRate = annualPct / 100 / 12;

  // ---- Sync handlers ----
  const onMonthsChange = (value: number | undefined) => {
    value = !value ? 0 : value;
    setMonthsStr(value);
    if (value > 0) setYearsStr(value / 12);
    if (!value) setYearsStr(0);
  };

  const onYearsChange = (value: number | undefined) => {
    value = !value ? 0 : value;
    setYearsStr(value);
    if (value > 0) setMonthsStr(value * 12);
    if (!value) setMonthsStr(0);
  };

  const onAnnualChange = (value: number | undefined) => {
    value = !value ? 0 : value;
    setAnnualRate(value);
    if (value >= 0) setMonthlyRatePct(value ? value / 12 : 0);
  };

  const onMonthlyRateChange = (value: number | undefined) => {
    value = !value ? 0 : value;
    setMonthlyRatePct(value);
    if (value >= 0) setAnnualRate(value ? value * 12 : 0);
  };

  // ---- Schedule ----
  const schedule = useMemo<Row[]>(() => {
    if (!startDate || !numP || !annualPct || !n) return [];

    const rows: Row[] = [];
    let balance = numP;
    let prevDate = addMonthsKeepDay(startDate, 0);

    const annuityPayment = Math.round(-pmt(monthlyRate, n, numP));
    const rawFixedPrincipal = n ? numP / n : 0;

    for (let i = 1; i <= n; i++) {
      const due = addMonthsKeepDay(startDate, i);
      const days = Math.max(1, daysBetweenUTC(prevDate, due));
      const interest = Math.round(balance * dailyRate * days);

      let principalPart = 0;
      let payment = 0;

      if (method === "annuity") {
        if (i < n) {
          payment = annuityPayment;
          principalPart = Math.max(0, payment - interest);
        } else {
          principalPart = balance;
          payment = principalPart + interest;
        }
      } else {
        principalPart = i < n ? Math.round(rawFixedPrincipal) : balance;
        principalPart = Math.min(principalPart, balance);
        payment = principalPart + interest;
      }

      const nextBalance = Math.max(0, balance - principalPart);

      rows.push({
        idx: i,
        days,
        interest,
        principal: principalPart,
        payment,
        balance: nextBalance,
      });

      balance = nextBalance;
      prevDate = due;
    }
    return rows;
  }, [startDate, numP, annualPct, n, method, dailyRate, monthlyRate]);

  const totals = useMemo(() => {
    let ti = 0,
      tp = 0,
      tpay = 0;
    schedule.forEach((r) => {
      ti += r.interest;
      tp += r.principal;
      tpay += r.payment;
    });
    return { ti, tp, tpay };
  }, [schedule]);

  // Аннуитын сарын тогтмол, Үндсэн тэнцүүний эхний/сүүлийн сарын төлбөр
  const annuityMonthlyRaw =
    numP && annualPct && n ? Math.round(-pmt(monthlyRate, n, numP)) : 0;
  const firstPayment = schedule.length ? schedule[0].payment : 0;
  const lastPayment = schedule.length
    ? schedule[schedule.length - 1].payment
    : 0;
  const displayValue =
    method === "annuity"
      ? annuityMonthlyRaw
        ? fmtMoney(annuityMonthlyRaw)
        : ""
      : firstPayment
      ? fmtMoney(firstPayment)
      : "";

  // Үндсэн тэнцүү үед тайлбар (range)
  const displayHint =
    method === "equalPrincipal" && firstPayment && lastPayment
      ? `${t("final-payment")} ${fmtMoney(lastPayment)}`
      : undefined;

  // Date -> 'yyyy-mm-dd' (local)
  const toLocalISO = (d: Date) => {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  // 'yyyy-mm-dd' -> Date (local 00:00)
  const fromLocalISO = (iso: string) => new Date(`${iso}T00:00:00`);
  const selectedDateObj = startDate ? fromLocalISO(startDate) : undefined;
  const { isOpen, onOpen, onClose } = useDisclosure();
  const onDateChanged: DayPickerSingleProps["onSelect"] = (date) => {
    if (date) {
      setStartDate(toLocalISO(date));
      onClose();
    }
  };
  const handleModalClose = () => {
    onClose();
  };
  return (
    <div className="flex flex-col gap-3">
      <RadioGroup
        orientation="horizontal"
        value={method}
        onValueChange={(v) => setMethod(v as any)}
        classNames={{
          wrapper: "inline-flex w-fit gap-sm",
        }}
      >
        <Radio value="annuity">{t("annuity-loan")}</Radio>
        <Radio value="equalPrincipal">{t("principal-loan")}</Radio>
      </RadioGroup>
      <div className="flex gap-2 flex-row items-stretch">
        <NumberInput
          className="basis-1/2"
          label={t("loan-amount")}
          value={principal}
          onValueChange={(v) => setPrincipal(v ?? 0)}
          endContent={
            <span className="text-default-400 text-small">{LOCAL_CURR}</span>
          }
        />
        <Popover
          className="basis-1/2 bg-content2"
          classNames={{ trigger: cn("basis-1/2") }}
          placement="bottom"
          isOpen={isOpen}
          onOpenChange={onOpen}
          onClose={handleModalClose}
        >
          <PopoverTrigger>
            <button
              type="button"
              onClick={onOpen}
              className="
                w-full h-[56px] min-h-[56px]
                bg-content2 rounded-large px-3 py-0
              "
            >
              <div className="flex flex-col text-left gap-xs">
                <span className="text-xs text-content6">{t("start-date")}</span>
                <span className="text-sm">{startDate}</span>
              </div>
            </button>
          </PopoverTrigger>
          <PopoverContent>
            {(titleProps) => (
              <>
                <Calendar
                  locale={locales}
                  mode="single"
                  selected={selectedDateObj}
                  showOutsideDays
                  defaultMonth={selectedDateObj ?? new Date()}
                  initialFocus
                  onSelect={onDateChanged}
                />
                <Button variant="flat" onPress={onClose}>
                  {t("close")}
                </Button>
              </>
            )}
          </PopoverContent>
        </Popover>
      </div>
      <div className="flex gap-2">
        <NumberInput
          label={t("monthly-interest")}
          value={monthlyRatePct}
          onValueChange={onMonthlyRateChange}
          endContent={<span className="text-default-400 text-small">%</span>}
        />
        <NumberInput
          label={t("annual-interest")}
          value={annualRate}
          onValueChange={onAnnualChange}
          endContent={
            <div className="pointer-events-none flex items-center">
              <span className="text-default-400 text-small">%</span>
            </div>
          }
        />
      </div>
      <div className="flex gap-2">
        <NumberInput
          label={t("months")}
          value={monthsStr}
          onValueChange={onMonthsChange}
        />
        <NumberInput
          label={t("years")}
          value={yearsStr}
          onValueChange={onYearsChange}
        />
      </div>
      <div className="flex gap-2">
        <div className="basis-1/2">
          <Input
            isReadOnly
            label={
              method === "annuity" ? t("monthly-payment") : t("first-payment")
            }
            value={displayValue as any}
            description={displayHint}
            endContent={<span className="text-default-400 text-small">₮</span>}
          />
        </div>
        {!!schedule.length && (
          <div className="flex gap-2 basis-1/2">
            <Input
              isReadOnly
              label={t("total-interest-paid")}
              value={fmtMoney(totals.ti)}
            />
            <Input
              isReadOnly
              label={t("total-payment")}
              value={fmtMoney(totals.tpay)}
            />
          </div>
        )}
      </div>
      {!!schedule.length && !sidebar && (
        <>
          <div className="mt-sm border-1 rounded-large overflow-hidden">
            <div className="max-h-[50vh] overflow-auto w-full">
              <Table className="table-fixed w-full text-sm">
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-center">{t("months")}</TableHead>
                    <TableHead className="text-center">{t("days")}</TableHead>
                    <TableHead className="text-end">{t("interest")}</TableHead>
                    <TableHead className="text-end">{t("principal")}</TableHead>
                    <TableHead className="text-end">{t("total")}</TableHead>
                    <TableHead className="text-end">{t("balance")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {schedule.map((r) => (
                    <TableRow key={r.idx}>
                      <TableCell className="text-center">{r.idx}</TableCell>
                      <TableCell className="text-center">{r.days}</TableCell>
                      <TableCell className="text-end">
                        {fmtMoney(r.interest)}
                      </TableCell>
                      <TableCell className="text-end">
                        {fmtMoney(r.principal)}
                      </TableCell>
                      <TableCell className="text-end">
                        {fmtMoney(r.payment)}
                      </TableCell>
                      <TableCell className="text-end">
                        {fmtMoney(r.balance)}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell
                      colSpan={2}
                      className="text-right font-medium uppercase font-semibold"
                    >
                      {t("total")}
                    </TableCell>
                    <TableCell className="text-end font-medium font-semibold">
                      {fmtMoney(totals.ti)}
                    </TableCell>
                    <TableCell className="text-end font-medium font-semibold">
                      {fmtMoney(totals.tp)}
                    </TableCell>
                    <TableCell className="text-end font-medium font-semibold">
                      {fmtMoney(totals.tpay)}
                    </TableCell>
                    <TableCell />
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
