"use client";

import {
  Button,
  cn,
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Radio,
  RadioGroup,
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
import { toNumber } from "@/lib/utils";
import { Calendar } from "../ui/calendar";
import { mn, enUS } from "date-fns/locale";
import { DayPickerSingleProps } from "react-day-picker";

/** --------- Туслах төрлүүд --------- */
type Row = {
  idx: number;
  days: number;
  interest: number;
  contribution: number;
  balance: number;
};

/** --------- Туслах функцууд --------- */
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
  // Local date руу хөрвүүлж буцаана
  return new Date(
    target.getUTCFullYear(),
    target.getUTCMonth(),
    target.getUTCDate()
  );
};

const daysBetweenUTC = (a: Date, b: Date) =>
  Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));

/** --------- Компонент --------- */
export default function SavingCalc({ sidebar = false }: { sidebar?: boolean }) {
  const current_locale = useLocale();
  const locales = current_locale === "mn" ? mn : enUS;
  const format = useFormatter();
  const t = useTranslations("global.calc");

  // ---- Орцууд ----
  const [startDate, setStartDate] = useState<string>(todayISO());
  const [initialDeposit, setInitialDeposit] = useState<string>("");
  const [monthlyContribution, setMonthlyContribution] = useState<string>("");

  // Хүү синк
  const [annualRate, setAnnualRate] = useState<string>(""); // %
  const [monthlyRatePct, setMonthlyRatePct] = useState<string>(""); // %

  // Хугацаа синк
  const [monthsStr, setMonthsStr] = useState<string>("");
  const [yearsStr, setYearsStr] = useState<string>("");

  // Режим: simple | compound
  const [method, setMethod] = useState<"simple" | "compound">("simple");

  // ---- Derived ----
  const numInitial = toNumberMN(initialDeposit);
  const numMonthly = toNumberMN(monthlyContribution);

  const n = Math.max(
    0,
    Math.round(toNumberMN(monthsStr) || toNumberMN(yearsStr) * 12 || 0)
  );

  const annualPct = toNumberMN(annualRate) || toNumberMN(monthlyRatePct) * 12;
  const monthlyPct = toNumberMN(monthlyRatePct) || toNumberMN(annualRate) / 12;

  const dailyRate = annualPct / 100 / 365;

  // ---- Sync handlers ----
  const onMonthsChange = (v: string) => {
    setMonthsStr(v);
    const m = toNumberMN(v);
    if (m > 0) setYearsStr(String(m / 12));
    if (!v) setYearsStr("");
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
    if (!startDate || !annualPct || !n) return [];

    const rows: Row[] = [];

    let principalBalance = numInitial; // зөвхөн хийсэн орлого (simple-д хүү бодох суурь)
    let totalBalance = numInitial; // нийт үлдэгдэл (compound-д хүү нэмж өсгөнө)
    let prevDate = addMonthsKeepDay(startDate, 0);

    for (let i = 1; i <= n; i++) {
      const due = addMonthsKeepDay(startDate, i);
      const days = Math.max(1, daysBetweenUTC(prevDate, due));

      // Хүүд тооцох суурь:
      const base = method === "compound" ? totalBalance : principalBalance;

      // Хонгийн хүү (сар бүрийн цикл)
      const interest = Math.round(base * dailyRate * days);

      // Эхлээд тухайн сарын хүүг бодоод:
      if (method === "compound") {
        totalBalance += interest; // хүүгээ нэмж нийлмэл болгоно
      }
      // Сарын тогтмол орлого due өдөр орно (дарах сар хүртэл хүү бодолтод оролцоно)
      principalBalance += numMonthly;
      totalBalance += numMonthly;

      rows.push({
        idx: i,
        days,
        interest,
        contribution: numMonthly,
        balance: method === "compound" ? totalBalance : principalBalance,
      });

      prevDate = due;
    }

    return rows;
  }, [startDate, numInitial, numMonthly, annualPct, n, method, dailyRate]);

  const totals = useMemo(() => {
    let ti = 0,
      tc = numInitial,
      fb = method === "compound" ? numInitial : numInitial;
    schedule.forEach((r) => {
      ti += r.interest;
      tc += r.contribution;
      fb = r.balance;
    });
    const finalBalance = method === "compound" ? fb : tc + ti;
    return { ti, tc, finalBalance };
  }, [schedule, numInitial, method]);

  // Тайлбар/харагдацад хэрэгтэй жижиг тоонууд
  const firstMonthInterest = schedule.length ? schedule[0].interest : 0;

  // Date helpers
  const toLocalISO = (d: Date) => {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };
  const fromLocalISO = (iso: string) => new Date(`${iso}T00:00:00`);
  const selectedDateObj = startDate ? fromLocalISO(startDate) : undefined;
  const { isOpen, onOpen, onClose } = useDisclosure();
  const onDateChanged: DayPickerSingleProps["onSelect"] = (date) => {
    if (date) {
      setStartDate(toLocalISO(date));
      onClose();
    }
  };
  const handleModalClose = () => onClose();
  return (
    <div className="flex flex-col gap-3">
      <RadioGroup
        orientation="horizontal"
        value={method}
        onValueChange={(v) => setMethod(v as any)}
        classNames={{
          wrapper: "bg-content2 rounded-lg p-sm inline-flex gap-sm w-fit",
        }}
      >
        <Radio value="simple">
          {t("simple-saving") /* Энгийн тооцоолуур */}
        </Radio>
        <Radio value="compound">{t("compound-saving") /* Хүүнээс хүү */}</Radio>
      </RadioGroup>
      <div className="flex gap-2 flex-row items-stretch">
        <Input
          className="basis-1/2"
          label={t("initial-deposit")}
          value={
            format.number(toNumber(initialDeposit), {
              maximumFractionDigits: 2,
            }) + (initialDeposit.endsWith(".") ? "." : "")
          }
          onValueChange={setInitialDeposit}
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
              className="w-full h-[56px] min-h-[56px] bg-content2 rounded-large px-3 py-0"
            >
              <div className="flex flex-col text-left gap-xs">
                <span className="text-xs text-content6">{t("start-date")}</span>
                <span className="text-sm">{startDate}</span>
              </div>
            </button>
          </PopoverTrigger>
          <PopoverContent>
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
          </PopoverContent>
        </Popover>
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
            format.number(toNumber(annualRate), { maximumFractionDigits: 2 }) +
            (annualRate.endsWith(".") ? "." : "")
          }
          onValueChange={onAnnualChange}
          endContent={<span className="text-default-400 text-small">%</span>}
        />
      </div>
      <div className="flex gap-2">
        <Input
          label={t("months")}
          value={isFinite(toNumber(monthsStr)) ? monthsStr : ""}
          onValueChange={onMonthsChange}
        />
        <Input
          label={t("years")}
          value={
            isFinite(toNumber(yearsStr))
              ? format.number(toNumber(yearsStr), { maximumFractionDigits: 2 })
              : ""
          }
          onValueChange={onYearsChange}
        />
      </div>
      <div className="flex gap-2">
        <div className="basis-1/2">
          <Input
            label={t("monthly-contribution")}
            value={
              format.number(toNumber(monthlyContribution), {
                maximumFractionDigits: 2,
              }) + (monthlyContribution.endsWith(".") ? "." : "")
            }
            onValueChange={setMonthlyContribution}
            endContent={
              <span className="text-default-400 text-small">{LOCAL_CURR}</span>
            }
          />
        </div>
        {!!schedule.length && (
          <div className="flex basis-1/2 gap-2">
            {!sidebar && (
              <Input
                isReadOnly
                label={t("contribution")}
                value={fmtMoney(totals.tc)}
                endContent={
                  <span className="text-default-400 text-small">₮</span>
                }
              />
            )}
            <Input
              isReadOnly
              label={t("interest")}
              value={fmtMoney(totals.ti)}
              endContent={
                <span className="text-default-400 text-small">₮</span>
              }
            />
            <Input
              isReadOnly
              label={t("total")}
              value={fmtMoney(totals.finalBalance)}
              endContent={
                <span className="text-default-400 text-small">₮</span>
              }
            />
          </div>
        )}
      </div>
      {!!schedule.length && !sidebar && (
        <>
          <div className="mt-sm border-1 rounded-large overflow-hidden">
            <div className="max-h-[50vh] overflow-auto w-full">
              <Table className="mt-sm border-1 w-full">
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-center">{t("months")}</TableHead>
                    <TableHead className="text-center">{t("days")}</TableHead>
                    <TableHead className="text-end">{t("interest")}</TableHead>
                    <TableHead className="text-end">
                      {t("monthly-contribution")}
                    </TableHead>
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
                        {fmtMoney(r.contribution)}
                      </TableCell>
                      <TableCell className="text-end">
                        {fmtMoney(r.balance)}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell
                      colSpan={2}
                      className="text-right font-medium uppercase"
                    >
                      {t("total")}
                    </TableCell>
                    <TableCell className="text-end font-medium">
                      {fmtMoney(totals.ti)}
                    </TableCell>
                    <TableCell className="text-end font-medium">
                      {fmtMoney(totals.tc - 0)}
                    </TableCell>
                    <TableCell className="text-end font-medium">
                      {fmtMoney(totals.finalBalance)}
                    </TableCell>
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
