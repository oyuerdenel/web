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
import { useMemo, useState } from "react";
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
  contribution: number; // сарын нэмэгдэл
  interest: number;     // тухайн сарын хүү (rounded)
  balance: number;      // сарын эцсийн үлдэгдэл (rounded)
};

const COMPOUND_OPTIONS = [
  { key: "12", label: "Monthly (12)" },
  { key: "4", label: "Quarterly (4)" },
  { key: "2", label: "Semiannual (2)" },
  { key: "1", label: "Annual (1)" },
] as const;

type Mode = "simple" | "compound"; // Энгийн vs Хүүнээс-хүү

export default function SavingCalc() {
  const t = useTranslations("global.saving");
  const format = useFormatter();

  // Оролтууд
  const [initial, setInitial] = useState("");
  const [monthly, setMonthly] = useState("");
  const [annualRate, setAnnualRate] = useState("");
  const [years, setYears] = useState("");
  const [compPerYear, setCompPerYear] =
    useState<"12" | "4" | "2" | "1">("12");

  // Горим: "simple" (Энгийн) эсвэл "compound" (Хүүнээс-хүү)
  const [mode, setMode] = useState<Mode>("simple");

  // Дэлгэрэнгүй
  const [showDetails, setShowDetails] = useState(false);

  // Parse
  const P0 = toNumber(initial) || 0;
  const PMT = toNumber(monthly) || 0;
  const rAnnual = (toNumber(annualRate) || 0) / 100;
  const Y = toNumber(years) || 0;
  const n = Number(compPerYear);
  const totalMonths = Math.max(0, Math.round(Y * 12));

  // Туслах
  const r0 = (x: number) => Math.round(x);                     // ₮-д дугуйлалт (хүснэгт)
  const roundToK = (x: number) => Math.round(x / 1000) * 1000; // мянгад

  // COMPOUND горимын сараар үр дүнтэй хүү:
  // r_month = (1 + rAnnual / n)^(n/12) - 1
  const rMonth = useMemo(() => {
    if (rAnnual <= 0) return 0;
    return Math.pow(1 + rAnnual / n, n / 12) - 1;
  }, [rAnnual, n]);

  // ---------------- ЭНГИЙН (Simple, хүүгээс хүү бодохгүй) ----------------
  // Топлайн (алгебр): Interest = P0*r + PMT*r*((M-1)*M)/(2*12), PMT сар бүрийн төгсгөлд орно
  const simpleTopline = useMemo(() => {
    const M = totalMonths;
    const contributed = P0 + PMT * M;
    if (M <= 0 || rAnnual <= 0) {
      return { contributed, interest: 0, final: contributed };
    }
    const interestP0 = P0 * rAnnual;
    const monthsEarnedStream = (M * (M - 1)) / 2; // 11+10+...+0
    const interestPMT = PMT * rAnnual * (monthsEarnedStream / 12);
    const interest = interestP0 + interestPMT;
    const final = contributed + interest;
    return { contributed, interest, final };
  }, [P0, PMT, rAnnual, totalMonths]);

  // Simple горимын хүснэгт: сар бүрийн хүү = (P0 + PMT*(m-1)) * (rAnnual/12)
  const simpleSchedule = useMemo(() => {
    const M = totalMonths;
    const out: Row[] = [];
    if (M === 0) return { rows: out, totals: { contributed: P0, interest: 0, final: P0 } };

    let balance = r0(P0);
    let totalContrib = r0(P0);
    let totalInt = 0;

    for (let m = 1; m <= M; m++) {
      const base = P0 + PMT * (m - 1);            // хүү дээр “хүү хуримтлуулахгүй”
      const interest = r0(base * (rAnnual / 12)); // тухайн сарын хүү
      balance = r0(balance + interest);           // балансаа хүүгээр өсгөнө (үзүүлэхийн тулд)
      totalInt = r0(totalInt + interest);

      if (PMT > 0) {
        balance = r0(balance + PMT);              // сарын төгсгөлд PMT нэмнэ
        totalContrib = r0(totalContrib + PMT);
      }

      out.push({
        period: m,
        contribution: PMT,
        interest,
        balance,
      });
    }
    const final = r0(totalContrib + totalInt);
    return { rows: out, totals: { contributed: totalContrib, interest: totalInt, final } };
  }, [P0, PMT, rAnnual, totalMonths]);

  // ---------------- ХҮҮНЭЭС ХҮҮ (Compound) ----------------
  const compoundSchedule = useMemo(() => {
    const M = totalMonths;
    const out: Row[] = [];
    if (M === 0) return { rows: out, totals: { contributed: P0, interest: 0, final: P0 } };

    let balance = r0(P0);
    let totalContrib = r0(P0);
    let totalInt = 0;

    for (let m = 1; m <= M; m++) {
      const interest = r0(balance * rMonth);  // хүүгээс хүү
      balance = r0(balance + interest);
      totalInt = r0(totalInt + interest);

      if (PMT > 0) {
        balance = r0(balance + PMT);          // сарын төгсгөлд PMT орно
        totalContrib = r0(totalContrib + PMT);
      }

      out.push({
        period: m,
        contribution: PMT,
        interest,
        balance,
      });
    }

    return { rows: out, totals: { contributed: totalContrib, interest: totalInt, final: balance } };
  }, [P0, PMT, rMonth, totalMonths]);

  // Идэвхтэй горим
  const active = mode === "simple" ? simpleSchedule : compoundSchedule;

  // Толгой дүн (тавиулт)
  const contributedExact = active.totals.contributed;
  const interestExact = mode === "simple" ? simpleTopline.interest : active.totals.interest;
  const finalExact = mode === "simple" ? simpleTopline.final : active.totals.final;

  // Банкинд харуулах тойм: мянгад ойрлуулж харуулъя
  const interestRoundedK = roundToK(interestExact);
  const finalRoundedK = roundToK(finalExact);

  return (
    <div className="gap-3 flex flex-col">

      {/* Горимын сонголт — “Энгийн” / “Хүүнээс хүү” */}
      <RadioGroup
        orientation="horizontal"
        value={mode}
        onValueChange={(v) => setMode(v as Mode)}
        classNames={{ wrapper: "bg-content2 rounded-lg p-sm flex flex-row gap-sm" }}
        label="Тооцоо хийх горим"
      >
        <div className="flex gap-4">
          <Radio value="simple">Энгийн тооцоолуур</Radio>
          <Radio value="compound">Хүүнээс хүү тооцох тооцоолуур</Radio>
        </div>
      </RadioGroup>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <Input
          label={t("initial")}
          value={
            format.number(toNumber(initial), { maximumFractionDigits: 2 }) +
            (initial.endsWith(".") ? "." : "")
          }
          onValueChange={setInitial}
          endContent={<div className="pointer-events-none flex items-center">
            <span className="text-default-400 text-small">{LOCAL_CURR}</span>
          </div>}
        />
        <Input
          label={t("monthly-contrib")}
          value={
            format.number(toNumber(monthly), { maximumFractionDigits: 2 }) +
            (monthly.endsWith(".") ? "." : "")
          }
          onValueChange={setMonthly}
          endContent={<div className="pointer-events-none flex items-center">
            <span className="text-default-400 text-small">{LOCAL_CURR}</span>
          </div>}
        />
        <Input
          label={t("annual-rate")}
          value={
            format.number(toNumber(annualRate), { maximumFractionDigits: 2 }) +
            (annualRate.endsWith(".") ? "." : "")
          }
          onValueChange={setAnnualRate}
          endContent={<div className="pointer-events-none flex items-center">
            <span className="text-default-400 text-small">%</span>
          </div>}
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
          isDisabled={mode === "simple"} // энгийн үед comp сонголт хэрэггүй
          onSelectionChange={(k) => {
            const val = Array.from(k as Set<string>)[0] as "12" | "4" | "2" | "1";
            setCompPerYear(val);
          }}
        >
          {COMPOUND_OPTIONS.map((o) => (
            <SelectItem key={o.key}>{o.label}</SelectItem>
          ))}
        </Select>
      </div>

      {/* Толгой дүн */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="text-sm">
          {t("future-value")}:{" "}
          <b>{format.number(finalExact, { maximumFractionDigits: 0 })} {LOCAL_CURR}</b>
        </div>
        <Button onPress={() => setShowDetails(true)}>{t("details")}</Button>
      </div>

      {/* Банкинд үзүүлэх тойм (мянгад ойрлуулсан) */}
      <div className="mt-2 p-3 rounded bg-content2 text-sm">
        <div className="flex justify-between">
          <span>Хуримтлуулах мөнгө</span>
          <b>₮{format.number(contributedExact, { maximumFractionDigits: 0 })}</b>
        </div>
        <div className="flex justify-between">
          <span>Хүүгийн орлого</span>
          <b>₮{format.number(interestRoundedK, { maximumFractionDigits: 0 })}</b>
        </div>
        <div className="flex justify-between">
          <span>Гүйлгээний дүн</span>
          <b>₮{format.number(finalRoundedK, { maximumFractionDigits: 0 })}</b>
        </div>
      </div>

      {/* Дэлгэрэнгүй хүснэгт */}
      <Modal
        isOpen={showDetails}
        onOpenChange={setShowDetails}
        backdrop="opaque"
        scrollBehavior="outside"
      >
        <ModalContent>
          <ModalBody>
            <div className="space-y-1 text-sm">
              <div>{t("total-contributed")}: {format.number(active.totals.contributed, { maximumFractionDigits: 0 })}</div>
              <div>{t("total-interest")}: {format.number(
                mode === "simple" ? simpleTopline.interest : active.totals.interest,
                { maximumFractionDigits: 0 }
              )}</div>
              <div>{t("final-balance")}: <b>{format.number(
                mode === "simple" ? simpleTopline.final : active.totals.final,
                { maximumFractionDigits: 0 }
              )}</b></div>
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
                {active.rows.map((r) => (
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
