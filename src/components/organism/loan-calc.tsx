"use client"
import {
  Button,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  Radio,
  RadioGroup,
  Tab,
} from "@heroui/react";
import { Key, useEffect, useState } from "react";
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
import { Tabs } from "../ui/tabs";

type MonthlyPayment = {
  principal: number;
  interest: number;
  balance: number;
};

export default function LoanCalc() {
  const t = useTranslations("global.calc");
  const format = useFormatter();

  const [principal, setPrincipal] = useState("");
  const [monthlyInterest, setMonthlyInterest] = useState("");
  const [annualInterest, setAnnualInterest] = useState("");
  const [months, setMonths] = useState("");
  const [years, setYears] = useState("");
  const [monthlyPayment, setMonthlyPayment] = useState("");
  const [displayDetails, toggleDetails] = useState(false);
  const [monthlyPayments, setMonthlyPayments] = useState(
    [] as MonthlyPayment[]
  );
  const [totalInterest, setTotalInterest] = useState(0);

  const [method, setMethod] = useState<"annuityLoan" | "principalLoan">("annuityLoan");
  useEffect(() => {
    if (displayDetails) {
      recomputeAll();
    }
    // eslint-disable-next-line
  }, [displayDetails, method, principal, annualInterest, years, months]);

  const handleSetMonthlyPayment = (value: number) => {
    setMonthlyPayment("" + value);
    setTotalInterest(0);
  };

  const handleYearlyInterestChange = (value: string) => {
    const _annual = isNaN(toNumber(value)) ? 0 : toNumber(value);
    setAnnualInterest(value);
    setMonthlyInterest("" + _annual / 12);
    recomputeAll(principal, value, years, method);
  };

  const handleMonthlyInterestChange = (value: string) => {
    const _monthly = isNaN(toNumber(value)) ? 0 : toNumber(value);
    setAnnualInterest("" + _monthly * 12);
    setMonthlyInterest(value);
    recomputeAll(principal, "" + (_monthly * 12), years, method);
  };

  const handleMonthsChange = (value: string) => {
    const _months = isNaN(toNumber(value)) ? 0 : toNumber(value);
    setMonths(value);
    setYears("" + _months / 12);
    recomputeAll(principal, annualInterest, "" + (_months / 12), method);
  };

  const handleYearsChange = (value: string) => {
    const _years = isNaN(toNumber(value)) ? 0 : toNumber(value);
    setMonths("" + _years * 12);
    setYears(value);
    recomputeAll(principal, annualInterest, value, method);
  };

  const handleMonthlyPaymentChange = (value: string) => {
    const _monthly = isNaN(toNumber(value)) ? 0 : toNumber(value);
    handleSetMonthlyPayment(_monthly);

    if (method === "annuityLoan") {
      const { years, months } = calculateLoanDuration(
        toNumber(principal),
        _monthly,
        toNumber(annualInterest)
      );
      setYears("" + years);
      setMonths("" + months);
    }
    // For principalLoan, we don't reverse-calc; the field is just display/override.
  };
  function buildAnnuitySchedule(principal: number, monthlyRate: number, months: number) {
    const mp = calculateMonthlyPayment(principal, monthlyRate * 12 * 100, months / 12); // reuse your function signature
    let balance = principal;
    let totalInterestPaid = 0;
    const payments: MonthlyPayment[] = [];
    for (let i = 0; i < months; i++) {
      const interest = balance * monthlyRate;
      const principalPart = mp - interest;
      payments.push({ principal: principalPart, interest, balance });
      balance = Math.max(0, balance - principalPart);
      totalInterestPaid += interest;
    }
    return { payments, totalInterestPaid, representativeMonthlyPayment: mp };
  }

  function buildPrincipalSchedule(principal: number, monthlyRate: number, months: number) {
    if (months <= 0) return { payments: [], totalInterestPaid: 0, representativeMonthlyPayment: 0 };

    const fixedPrincipal = principal / months;
    let balance = principal;
    let totalInterestPaid = 0;
    const payments: MonthlyPayment[] = [];

    for (let i = 0; i < months; i++) {
      const interest = balance * monthlyRate;
      const monthlyPayment = fixedPrincipal + interest; // declines over time
      payments.push({ principal: fixedPrincipal, interest, balance });
      balance = Math.max(0, balance - fixedPrincipal);
      totalInterestPaid += interest;
    }

    // For display in your single “Monthly payment” input, show month 1 (highest).
    const firstMonthPayment = payments.length
      ? payments[0].principal + payments[0].interest
      : 0;

    return {
      payments,
      totalInterestPaid,
      representativeMonthlyPayment: firstMonthPayment,
    };
  }
  function recomputeAll(
    principalStr = principal,
    annualStr = annualInterest,
    yearsStr = years,
    methodSel = method
  ) {
    const P = toNumber(principalStr) || 0;
    const y = toNumber(yearsStr) || 0;
    const m = Math.round((toNumber(months) || (y * 12)) ?? 0);
    const annual = toNumber(annualStr) || 0;
    const monthlyRate = annual / 100 / 12;
    const n = m || Math.round(y * 12);

    if (!P || !n || !isFinite(monthlyRate)) {
      setMonthlyPayments([]);
      setTotalInterest(0);
      setMonthlyPayment("");
      return;
    }

    const { payments, totalInterestPaid, representativeMonthlyPayment } =
      methodSel === "principalLoan"
        ? buildPrincipalSchedule(P, monthlyRate, n)
        : buildAnnuitySchedule(P, monthlyRate, n);

    setMonthlyPayments(payments);
    setTotalInterest(totalInterestPaid);
    // keep your single field meaningful:
    handleSetMonthlyPayment(representativeMonthlyPayment);
  }
  const handlePrincipalChange = (value: string) => {
    setPrincipal(value);
    recomputeAll(value, annualInterest, years, method);
  };

  return (
    <div className="gap-2 flex flex-col">
      <RadioGroup
        orientation="horizontal"
        onValueChange={(v) => {
          const m = v as "annuityLoan" | "principalLoan";
          setMethod(m);
          recomputeAll(principal, annualInterest, years, m);
        }}
        classNames={{ wrapper: "bg-content2 rounded-lg p-sm flex flex-row gap-sm" }}
      >
        <Radio value="annuityLoan" className="py-sm px-lg m-0">
          {t("AnnuityLoan")}
        </Radio>
        <Radio value="principalLoan" className="py-sm px-lg m-0">
          {t("PrincipalLoan")}
        </Radio>
      </RadioGroup>
      <Input
        label={t("loan-amount")}
        value={
          format.number(toNumber(principal), { maximumFractionDigits: 2 }) +
          (principal.endsWith(".") ? "." : "")
        }
        onValueChange={handlePrincipalChange}
        endContent={
          <div className="pointer-events-none flex items-center">
            <span className="text-default-400 text-small">{LOCAL_CURR}</span>
          </div>
        }
      />
      <div className="flex-row flex gap-2">
        <Input
          label={t("monthly-interest")}
          value={
            format.number(toNumber(monthlyInterest), {
              maximumFractionDigits: 2,
            }) + (monthlyInterest.endsWith(".") ? "." : "")
          }
          onValueChange={handleMonthlyInterestChange}
          endContent={
            <div className="pointer-events-none flex items-center">
              <span className="text-default-400 text-small">%</span>
            </div>
          }
        />
        <Input
          label={t("annual-interest")}
          value={
            format.number(toNumber(annualInterest), {
              maximumFractionDigits: 2,
            }) + (annualInterest.endsWith(".") ? "." : "")
          }
          onValueChange={handleYearlyInterestChange}
          endContent={
            <div className="pointer-events-none flex items-center">
              <span className="text-default-400 text-small">%</span>
            </div>
          }
        />
      </div>
      <div className="flex-row flex gap-2">
        <Input
          label={t("months")}
          value={isFinite(toNumber(months)) ? months : ""}
          onValueChange={handleMonthsChange}
        />
        <Input
          label={t("years")}
          value={
            isFinite(toNumber(years))
              ? format.number(toNumber(years), { maximumFractionDigits: 2 })
              : ""
          }
          onValueChange={handleYearsChange}
        />
      </div>
      <div>
        <Input
          label={t("monthly-payment")}
          value={
            isNaN(toNumber(monthlyPayment))
              ? ""
              : format.number(toNumber(monthlyPayment), {
                maximumFractionDigits: 2,
              })
          }
          onValueChange={handleMonthlyPaymentChange}
          endContent={
            <div className="pointer-events-none flex items-center">
              <span className="text-default-400 text-small">{LOCAL_CURR}</span>
            </div>
          }
        />
        <Button
          onPress={() => {
            toggleDetails(true);
          }}
        >
          {t("details")}
        </Button>
      </div>
      <Modal
        isOpen={displayDetails}
        onOpenChange={toggleDetails}
        backdrop="opaque"
        scrollBehavior="outside"
      >
        <ModalContent>
          <ModalBody>
            <div>
              {t("total-interest-paid")}:{" "}
              {format.number(totalInterest, { maximumFractionDigits: 0 })}
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-center">{t("years")}</TableHead>
                  <TableHead className="text-center">{t("months")}</TableHead>
                  <TableHead className="text-end">{t("interest")}</TableHead>
                  <TableHead className="text-end">{t("principal")}</TableHead>
                  <TableHead className="text-end">{t("balance")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {monthlyPayments.map((p, i) => (
                  <TableRow key={`month${i}`}>
                    {i % 12 == 0 && (
                      <TableCell
                        rowSpan={
                          toNumber(months) - i > 12 ? 12 : toNumber(months) - i
                        }
                      >
                        {Math.floor(i / 12) + 1}
                      </TableCell>
                    )}
                    <TableCell className="p-1 text-center">{i + 1}</TableCell>
                    <TableCell className="p-1 text-end">
                      {format.number(p.interest, { maximumFractionDigits: 0 })}
                    </TableCell>
                    <TableCell className="p-1 text-end">
                      {format.number(p.principal, { maximumFractionDigits: 0 })}
                    </TableCell>
                    <TableCell className="p-1 text-end">
                      {format.number(
                        p.balance - p.principal < 0
                          ? 0
                          : p.balance - p.principal,
                        {
                          maximumFractionDigits: 0,
                        }
                      )}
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

function calculateMonthlyPayment(principal: number, annualInterestRate: number, years: number) {
  const numberOfPayments = Math.max(1, Math.round(years * 12));
  if (!isFinite(numberOfPayments) || numberOfPayments <= 0) return 0;

  if (annualInterestRate === 0) {
    return principal / numberOfPayments;
  }
  const r = annualInterestRate / 100 / 12;
  return (principal * r) / (1 - Math.pow(1 + r, -numberOfPayments));
}

function calculateLoanDuration(principal: number, monthlyPayment: number, annualInterestRate: number) {
  const r = annualInterestRate / 100 / 12;

  if (monthlyPayment <= 0 || principal <= 0) return { years: 0, months: 0 };

  // 0% interest: n = P / A
  if (r === 0) {
    const n = principal / monthlyPayment;
    return { years: n / 12, months: Math.round(n) };
  }

  // Payment must exceed monthly interest on principal
  if (monthlyPayment <= principal * r) return { years: 0, months: 0 };

  const n = Math.log(monthlyPayment / (monthlyPayment - principal * r)) / Math.log(1 + r);
  return { years: n / 12, months: Math.round(n) };
}
