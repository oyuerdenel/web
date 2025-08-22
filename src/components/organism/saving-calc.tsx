"use client";

import {
  Button,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  Radio,
  RadioGroup,
  Select,
  SelectItem,
} from "@heroui/react";
import { useEffect, useMemo, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import {
  Table,
  TableHead,
  TableBody,
  TableHeader,
  TableRow,
  TableCell,
} from "../ui/table";
import { toNumber } from "@/lib/utils";
import { LOCAL_CURR } from "@/global";

type Row = {
  period: number;       // 1..N months
  contribution: number; // this month’s contribution
  interest: number;     // this month’s interest
  balance: number;      // end-of-month balance
};

const COMPOUND_OPTIONS = [
  { key: "12", label: "Monthly (12)" },
  { key: "4", label: "Quarterly (4)" },
  { key: "2", label: "Semiannual (2)" },
  { key: "1", label: "Annual (1)" },
] as const;

export default function SavingCalc() {
  const t = useTranslations("global.saving");
  const format = useFormatter();

  // Inputs
  const [initial, setInitial] = useState("");
  const [monthly, setMonthly] = useState("");
  const [annualRate, setAnnualRate] = useState("");
  const [years, setYears] = useState("");
  const [compPerYear, setCompPerYear] =
    useState<"12" | "4" | "2" | "1">("12");
  const [contribTiming, setContribTiming] =
    useState<"end" | "begin">("end");

  // Details modal + results
  const [showDetails, setShowDetails] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [totals, setTotals] = useState({
    contributed: 0,
    interest: 0,
    final: 0,
  });

  // Parsed numbers
  const P0 = toNumber(initial) || 0;
  const PMT = toNumber(monthly) || 0;
  const rAnnual = (toNumber(annualRate) || 0) / 100;
  const Y = toNumber(years) || 0;
  const n = Number(compPerYear); // compounding per year

  // months on the timeline
  const totalMonths = Math.max(0, Math.round(Y * 12));

  // Effective monthly rate derived from nominal rAnnual with n compounding periods:
  // r_month = (1 + rAnnual / n)^(n/12) - 1
  const rMonth = useMemo(() => {
    if (rAnnual <= 0) return 0;
    return Math.pow(1 + rAnnual / n, n / 12) - 1;
  }, [rAnnual, n]);

  // Build a month-by-month schedule so the table mirrors your loan UI style
  const buildSchedule = () => {
    let balance = P0;
    let totalContrib = P0;
    let totalInt = 0;
    const out: Row[] = [];

    for (let m = 1; m <= totalMonths; m++) {
      if (contribTiming === "begin" && PMT > 0) {
        balance += PMT;
        totalContrib += PMT;
      }

      const interest = balance * rMonth;
      balance += interest;
      totalInt += interest;

      if (contribTiming === "end" && PMT > 0) {
        balance += PMT;
        totalContrib += PMT;
      }

      out.push({
        period: m,
        contribution: PMT,
        interest,
        balance,
      });
    }

    setRows(out);
    setTotals({ contributed: totalContrib, interest: totalInt, final: balance });
  };

  useEffect(() => {
    if (showDetails) buildSchedule();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showDetails, initial, monthly, annualRate, years, compPerYear, contribTiming]);

  // Closed-form top-line FV (principal grown at n-compounding + monthly stream approximated with effective monthly rate)
  const topLineFV = useMemo(() => {
    if (Y <= 0) return P0;

    if (rAnnual === 0) {
      return P0 + PMT * 12 * Y;
    }

    const compRate = rAnnual / n;
    const periods = n * Y;

    const fvP0 = P0 * Math.pow(1 + compRate, periods);

    // Use effective monthly rate k consistent with chosen compounding:
    const k = Math.pow(1 + compRate, n / 12) - 1;
    let fvPMT: number;
    if (k === 0) {
      fvPMT = PMT * 12 * Y;
    } else {
      fvPMT = PMT * ((Math.pow(1 + k, 12 * Y) - 1) / k);
      if (contribTiming === "begin") fvPMT *= (1 + k);
    }

    return fvP0 + fvPMT;
  }, [P0, PMT, rAnnual, Y, n, contribTiming]);

  return (
    <div className="gap-3 flex flex-col">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <Input
          label={t("initial")}
          value={
            format.number(toNumber(initial), { maximumFractionDigits: 2 }) +
            (initial.endsWith(".") ? "." : "")
          }
          onValueChange={setInitial}
          endContent={
            <div className="pointer-events-none flex items-center">
              <span className="text-default-400 text-small">{LOCAL_CURR}</span>
            </div>
          }
        />
        <Input
          label={t("monthly-contrib")}
          value={
            format.number(toNumber(monthly), { maximumFractionDigits: 2 }) +
            (monthly.endsWith(".") ? "." : "")
          }
          onValueChange={setMonthly}
          endContent={
            <div className="pointer-events-none flex items-center">
              <span className="text-default-400 text-small">{LOCAL_CURR}</span>
            </div>
          }
        />
        <Input
          label={t("annual-rate")}
          value={
            format.number(toNumber(annualRate), { maximumFractionDigits: 2 }) +
            (annualRate.endsWith(".") ? "." : "")
          }
          onValueChange={setAnnualRate}
          endContent={
            <div className="pointer-events-none flex items-center">
              <span className="text-default-400 text-small">%</span>
            </div>
          }
        />
        <Input
          label={t("years")}
          value={
            Number.isFinite(toNumber(years))
              ? format.number(toNumber(years), { maximumFractionDigits: 2 })
              : ""
          }
          onValueChange={setYears}
        />
        <Select
          label={t("compounding")}
          selectedKeys={[compPerYear]}
          onSelectionChange={(k) => {
            const val = Array.from(k as Set<string>)[0] as "12" | "4" | "2" | "1";
            setCompPerYear(val);
          }}
        >
          {COMPOUND_OPTIONS.map((o) => (
            <SelectItem key={o.key}>{o.label}</SelectItem>
          ))}
        </Select>

        <RadioGroup
          orientation="horizontal"
          value={contribTiming}
          onValueChange={(v) => setContribTiming(v as "begin" | "end")}
          classNames={{ wrapper: "bg-content2 rounded-lg p-sm flex flex-row gap-sm" }}
          label={t("contrib-timing")}
        >
          <div className="flex gap-4">
            <Radio value="end">{t("end-of-month")}</Radio>
            <Radio value="begin">{t("begin-of-month")}</Radio>
          </div>
        </RadioGroup>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="text-sm">
          {t("future-value")}: <b>{format.number(topLineFV, { maximumFractionDigits: 0 })} {LOCAL_CURR}</b>
        </div>
        <Button onPress={() => setShowDetails(true)}>{t("details")}</Button>
      </div>

      <Modal
        isOpen={showDetails}
        onOpenChange={setShowDetails}
        backdrop="opaque"
        scrollBehavior="outside"
      >
        <ModalContent>
          <ModalBody>
            <div className="space-y-1 text-sm">
              <div>{t("total-contributed")}: {format.number(totals.contributed, { maximumFractionDigits: 0 })}</div>
              <div>{t("total-interest")}: {format.number(totals.interest, { maximumFractionDigits: 0 })}</div>
              <div>{t("final-balance")}: <b>{format.number(totals.final, { maximumFractionDigits: 0 })}</b></div>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-center">{t("month")}</TableHead>
                  <TableHead className="text-end">{t("contrib")}</TableHead>
                  <TableHead className="text-end">{t("interest")}</TableHead>
                  <TableHead className="text-end">{t("balance")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={`m${r.period}`}>
                    <TableCell className="text-center">{r.period}</TableCell>
                    <TableCell className="text-end">
                      {format.number(r.contribution, { maximumFractionDigits: 0 })}
                    </TableCell>
                    <TableCell className="text-end">
                      {format.number(r.interest, { maximumFractionDigits: 0 })}
                    </TableCell>
                    <TableCell className="text-end">
                      {format.number(r.balance, { maximumFractionDigits: 0 })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ModalBody>
        </ModalContent>
      </Modal>
    </div>
  );
}
