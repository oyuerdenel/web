"use client";

import { Button, cn, Input, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, Popover, PopoverContent, PopoverTrigger, Radio, RadioGroup, useDisclosure } from "@heroui/react";
import { useMemo, useState } from "react";
import {
  Table, TableHead, TableBody, TableHeader, TableRow, TableCell,
} from "../ui/table";
import { LOCAL_CURR } from "@/global";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { toNumber } from "@/lib/utils";
import { Calendar } from "../ui/calendar";
import { mn, enUS } from "date-fns/locale";
import { DayPickerSingleProps } from "react-day-picker";


type Row = {
  idx: number;
  days: number;
  interest: number;
  principal: number;
  payment: number;
  balance: number;
};

const fmtMoney = (n: number) =>
  new Intl.NumberFormat("mn-MN", { maximumFractionDigits: 0 }).format(Math.round(n));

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
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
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

export default function LoanCalcDaily() {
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
  const [principal, setPrincipal] = useState<string>("");         // анхны утгагүй
  // Хүү синк
  const [annualRate, setAnnualRate] = useState<string>("");       // %
  const [monthlyRatePct, setMonthlyRatePct] = useState<string>(""); // %
  // Хугацаа синк
  const [monthsStr, setMonthsStr] = useState<string>("");         // сар
  const [yearsStr, setYearsStr] = useState<string>("");           // жил

  const [method, setMethod] = useState<"annuity" | "equalPrincipal">("annuity");

  // ---- Derived ----
  const numP = toNumberMN(principal);

  // months ← years*12 (хоосон бол 0)
  const n = Math.max(
    0,
    Math.round(toNumberMN(monthsStr) || (toNumberMN(yearsStr) * 12) || 0)
  );

  // annual% ← monthly%*12 (хоёулаа хоосон бол 0)
  const annualPct = toNumberMN(annualRate) || (toNumberMN(monthlyRatePct) * 12);
  const monthlyPct = toNumberMN(monthlyRatePct) || (toNumberMN(annualRate) / 12);

  const dailyRate = annualPct / 100 / 365;
  const monthlyRate = annualPct / 100 / 12;

  // ---- Sync handlers ----
  const onMonthsChange = (v: string) => {
    setMonthsStr(v);
    const m = toNumberMN(v);
    if (m > 0) setYearsStr(String(m / 12));
    if (!v) setYearsStr(""); // хоослохдоо талыг нь хоослоно
  };

  const onYearsChange = (v: string) => {
    setYearsStr(v);
    const y = toNumberMN(v);
    if (y > 0) setMonthsStr(String(y * 12));
    if (!v) setMonthsStr("");
  };

  const onAnnualChange = (v: string) => {
    setAnnualRate(v);
    const a = toNumberMN(v);
    if (a >= 0) setMonthlyRatePct(a ? String(a / 12) : "");
  };

  const onMonthlyRateChange = (v: string) => {
    setMonthlyRatePct(v);
    const m = toNumberMN(v);
    if (m >= 0) setAnnualRate(m ? String(m * 12) : "");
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

      rows.push({ idx: i, days, interest, principal: principalPart, payment, balance: nextBalance });

      balance = nextBalance;
      prevDate = due;
    }
    return rows;
  }, [startDate, numP, annualPct, n, method, dailyRate, monthlyRate]);

   const totals = useMemo(() => {
    let ti = 0, tp = 0, tpay = 0;
    schedule.forEach(r => { ti += r.interest; tp += r.principal; tpay += r.payment; });
    return { ti, tp, tpay };
  }, [schedule]);

  // Аннуитын сарын тогтмол, Үндсэн тэнцүүний эхний/сүүлийн сарын төлбөр
  const annuityMonthlyRaw = numP && annualPct && n ? Math.round(-pmt(monthlyRate, n, numP)) : 0;
  const firstPayment  = schedule.length ? schedule[0].payment : 0;
  const lastPayment   = schedule.length ? schedule[schedule.length - 1].payment : 0;
  const displayValue =
    method === "annuity"
      ? (annuityMonthlyRaw ? fmtMoney(annuityMonthlyRaw) : "")
      : (firstPayment ? fmtMoney(firstPayment) : "");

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
        classNames={{ wrapper: "bg-content2 rounded-lg p-sm inline-flex gap-sm w-fit" }}
      >
        <Radio value="annuity">{t("annuity-loan")}</Radio>
        <Radio value="equalPrincipal">{t("principal-loan")}</Radio>
      </RadioGroup>
      <div className="flex gap-2 flex-row items-stretch">
        <Input
          className="basis-1/2"
          label={t("loan-amount")}
          value={
            format.number(toNumber(principal), { maximumFractionDigits: 2 }) +
            (principal.endsWith(".") ? "." : "")
          }
          onValueChange={setPrincipal}
          endContent={<span className="text-default-400 text-small">{LOCAL_CURR}</span>}
        />
        <Popover className="basis-1/2 bg-content2" classNames={{trigger:cn("basis-1/2")}} placement="bottom" isOpen={isOpen} onOpenChange={onOpen} onClose={handleModalClose}>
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
                <span className="text-xs text-content6">{t('start-date')}</span>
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
        {/* <div className="basis-1/2" onClick={onOpen}>
          <Input
            label="Зээл авах өдөр"
            value={startDate}
            isReadOnly
          />
        </div>
        <Modal
          isOpen={isOpen}
          onOpenChange={onOpen}
          onClose={handleModalClose}
          size="md"
          placement="top"
          hideCloseButton
        >
          <ModalContent>
            {(onClose) => (
              <>
                <ModalHeader className="flex flex-col gap-1">
                  {t("select-date")}
                </ModalHeader>
                <ModalBody>
                  <Calendar
                    locale={locales}
                    mode="single"
                    selected={selectedDateObj}
                    showOutsideDays
                    defaultMonth={selectedDateObj ?? new Date()}
                    initialFocus
                    onSelect={onDateChanged}
                  />
                </ModalBody>
                <ModalFooter>
                  <Button variant="flat" onPress={onClose}>
                    {t("close")}
                  </Button>
                </ModalFooter>
              </>
            )}
          </ModalContent>
        </Modal> */}
        {/* <Input
          label="Зээл авах өдөр"
          type="date"
          value={startDate}
          onValueChange={setStartDate}
        /> */}
      </div>
      <div className="flex gap-2">
        <Input
          label={t("monthly-interest")}
          value={
            format.number(toNumber(monthlyRatePct), {
              maximumFractionDigits: 2,
            }) + (monthlyRatePct.endsWith(".") ? "." : "")
          }
          onValueChange={onMonthlyRateChange}
          endContent={<span className="text-default-400 text-small">%</span>}
        />
        <Input
          label={t("annual-interest")}
          value={
            format.number(toNumber(annualRate), {
              maximumFractionDigits: 2,
            }) + (annualRate.endsWith(".") ? "." : "")
          }
          onValueChange={onAnnualChange}
          endContent={
            <div className="pointer-events-none flex items-center">
              <span className="text-default-400 text-small">%</span>
            </div>
          }
        />
      </div>
      <div className="flex gap-2">
        <Input
          label={t("months")}
          value={isFinite(toNumber(monthsStr)) ? monthsStr : ""}
          onValueChange={onMonthsChange} />
        <Input
          label={t("years")}
          value={
            isFinite(toNumber(yearsStr))
              ? format.number(toNumber(yearsStr), { maximumFractionDigits: 2 })
              : ""
          }
          onValueChange={onYearsChange}  />
      </div>
      <div className="flex gap-2">
        <div className="basis-1/2">
          <Input
            isReadOnly
            label={
              method === "annuity"
                ? t("monthly-payment")
                : t("first-payment")
            }
            value={displayValue as any}
            description={displayHint}
            endContent={<span className="text-default-400 text-small">₮</span>}
          />
        </div>
        {
          !!schedule.length && (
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
          )
        }
      </div>
      {!!schedule.length && (
        <>
          <Table className="mt-sm border-1">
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
                  <TableCell className="text-end">{fmtMoney(r.interest)}</TableCell>
                  <TableCell className="text-end">{fmtMoney(r.principal)}</TableCell>
                  <TableCell className="text-end">{fmtMoney(r.payment)}</TableCell>
                  <TableCell className="text-end">{fmtMoney(r.balance)}</TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell colSpan={2} className="text-right font-medium uppercase">{t("days")}</TableCell>
                <TableCell className="text-end font-medium">{fmtMoney(totals.ti)}</TableCell>
                <TableCell className="text-end font-medium">{fmtMoney(totals.tp)}</TableCell>
                <TableCell className="text-end font-medium">{fmtMoney(totals.tpay)}</TableCell>
                <TableCell />
              </TableRow>
            </TableBody>
          </Table>
        </>
      )}
    </div>
  );
}
