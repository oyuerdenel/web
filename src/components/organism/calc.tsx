"use client"
import {
  Button,
  Input,
  Modal,
  ModalBody,
  ModalContent,
} from "@heroui/react";
import { useEffect, useState } from "react";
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

type MonthlyPayment = {
  principal: number;
  interest: number;
  balance: number;
};

export default function Calc() {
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

  useEffect(() => {
    if (displayDetails) {
      let balance = toNumber(principal);
      let totalInterestPaid = 0;
      const payments = [];
      for (var i = 0; i < toNumber(months); i++) {
        const interest = (balance * toNumber(monthlyInterest)) / 100;
        const principal = toNumber(monthlyPayment) - interest;
        var payment = {
          principal,
          interest,
          balance,
        };
        balance -= principal;
        totalInterestPaid += interest;

        payments.push(payment);
      }

      setTotalInterest(totalInterestPaid);
      setMonthlyPayments(payments);
    }
    // eslint-disable-next-line
  }, [displayDetails]);

  const handleSetMonthlyPayment = (value: number) => {
    setMonthlyPayment("" + value);
    setTotalInterest(0);
  };

  const handlePrincipalChange = (value: string) => {
    var _principal = toNumber(value);
    _principal = isNaN(_principal) ? 0 : _principal;
    setPrincipal(value);
    handleSetMonthlyPayment(
      calculateMonthlyPayment(
        _principal,
        toNumber(annualInterest),
        toNumber(years)
      )
    );
  };

  const handleYearlyInterestChange = (value: string) => {
    var _annual = toNumber(value);
    _annual = isNaN(_annual) ? 0 : _annual;
    setAnnualInterest(value);
    setMonthlyInterest("" + _annual / 12);
    handleSetMonthlyPayment(
      calculateMonthlyPayment(toNumber(principal), _annual, toNumber(years))
    );
  };

  const handleMonthlyInterestChange = (value: string) => {
    var _monthly = toNumber(value);
    _monthly = isNaN(_monthly) ? 0 : _monthly;
    setAnnualInterest("" + _monthly * 12);
    setMonthlyInterest(value);
    handleSetMonthlyPayment(
      calculateMonthlyPayment(
        toNumber(principal),
        _monthly * 12,
        toNumber(years)
      )
    );
  };

  const handleMonthsChange = (value: string) => {
    var _months = toNumber(value);
    _months = isNaN(_months) ? 0 : _months;
    setMonths(value);
    setYears("" + _months / 12);
    handleSetMonthlyPayment(
      calculateMonthlyPayment(
        toNumber(principal),
        toNumber(annualInterest),
        _months / 12
      )
    );
  };

  const handleYearsChange = (value: string) => {
    var _years = toNumber(value);
    _years = isNaN(_years) ? 0 : _years;
    setMonths("" + _years * 12);
    setYears(value);
    handleSetMonthlyPayment(
      calculateMonthlyPayment(
        toNumber(principal),
        toNumber(annualInterest),
        _years
      )
    );
  };

  const handleMonthlyPaymentChange = (value: string) => {
    var _monthly = toNumber(value);
    _monthly = isNaN(_monthly) ? 0 : _monthly;
    handleSetMonthlyPayment(_monthly);
    const { years, months } = calculateLoanDuration(
      toNumber(principal),
      _monthly,
      toNumber(annualInterest)
    );
    setYears("" + years);
    setMonths("" + months);
  };

  return (
    <div className="gap-2 flex flex-col">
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

function calculateMonthlyPayment(
  principal: number,
  annualInterestRate: number,
  years: number
) {
  // Convert annual interest rate to monthly and make it a decimal
  const monthlyInterestRate = annualInterestRate / 100 / 12;
  // Total number of monthly payments
  const numberOfPayments = years * 12;

  // Monthly payment formula
  const monthlyPayment =
    (principal * monthlyInterestRate) /
    (1 - Math.pow(1 + monthlyInterestRate, -numberOfPayments));

  return monthlyPayment;
}

function calculateLoanDuration(
  principal: number,
  monthlyPayment: number,
  annualInterestRate: number
) {
  // Convert annual interest rate to monthly and make it a decimal
  const monthlyInterestRate = annualInterestRate / 100 / 12;

  // Calculate the number of payments (months)
  const numberOfPayments =
    Math.log(
      monthlyPayment / (monthlyPayment - principal * monthlyInterestRate)
    ) / Math.log(1 + monthlyInterestRate);

  // Convert the number of payments to years and months
  const years = numberOfPayments / 12;
  const months = Math.round(numberOfPayments);

  return { years, months };
}
