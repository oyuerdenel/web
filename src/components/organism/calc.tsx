import { Input } from "@nextui-org/react";
import { useState } from "react";
import { useFormatter } from "next-intl";

export default function Calc() {
  const format = useFormatter();
  const [principal, setPrincipal] = useState(0);
  const [monthlyInterest, setMonthlyInterest] = useState(0);
  const [annualInterest, setAnnualInterest] = useState(0);
  const [months, setMonths] = useState(0);
  const [years, setYears] = useState(0);
  const [monthlyPayment, setMonthlyPayment] = useState(0);

  const handlePrincipalChange = (value: string) => {
    var _principal = +value.replaceAll(",", "");
    _principal = isNaN(_principal) ? 0 : _principal;
    setPrincipal(_principal);
    setMonthlyPayment(
      calculateMonthlyPayment(_principal, annualInterest, years)
    );
  };

  const handleYearlyInterestChange = (value: string) => {
    var _annual = +value.replaceAll(",", "");
    _annual = isNaN(_annual) ? 0 : _annual;
    setAnnualInterest(_annual);
    setMonthlyInterest(_annual / 12);
    setMonthlyPayment(calculateMonthlyPayment(principal, _annual, years));
  };

  const handleMonthlyInterestChange = (value: string) => {
    var _monthly = +value.replaceAll(",", "");
    _monthly = isNaN(_monthly) ? 0 : _monthly;
    setAnnualInterest(_monthly * 12);
    setMonthlyInterest(_monthly);
    setMonthlyPayment(calculateMonthlyPayment(principal, _monthly * 12, years));
  };

  const handleMonthsChange = (value: string) => {
    var _months = +value.replaceAll(",", "");
    _months = isNaN(_months) ? 0 : _months;
    setMonths(_months);
    setYears(_months / 12);
    setMonthlyPayment(
      calculateMonthlyPayment(principal, annualInterest, _months / 12)
    );
  };

  const handleYearsChange = (value: string) => {
    var _years = +value.replaceAll(",", "");
    _years = isNaN(_years) ? 0 : _years;
    setMonths(_years * 12);
    setYears(_years);
    setMonthlyPayment(
      calculateMonthlyPayment(principal, annualInterest, _years)
    );
  };

  const handleMonthlyPaymentChange = (value: string) => {
    var _monthly = +value.replaceAll(",", "");
    _monthly = isNaN(_monthly) ? 0 : _monthly;
    setMonthlyPayment(_monthly);
    const { years, months } = calculateLoanDuration(
      principal,
      _monthly,
      annualInterest
    );
    setYears(years);
    setMonths(months);
  };

  return (
    <>
      <Input
        label="үндсэн зээл"
        value={format.number(principal, { maximumFractionDigits: 2 })}
        onValueChange={handlePrincipalChange}
      />
      <div className="flex-row flex">
        <Input
          label="жилийн хүү"
          value={format.number(annualInterest, { maximumFractionDigits: 2 })}
          onValueChange={handleYearlyInterestChange}
        />
        <Input
          label="сарын хүү"
          value={format.number(monthlyInterest, { maximumFractionDigits: 2 })}
          onValueChange={handleMonthlyInterestChange}
        />
      </div>
      <div className="flex-row flex">
        <Input
          label="сар"
          value={isFinite(months) ? months.toString() : ""}
          onValueChange={handleMonthsChange}
        />
        <Input
          label="жил"
          value={
            isFinite(years)
              ? format.number(years, { maximumFractionDigits: 2 })
              : ""
          }
          onValueChange={handleYearsChange}
        />
      </div>
      <div>
        <Input
          label="сарын төлбөр"
          value={
            isNaN(monthlyPayment)
              ? ""
              : format.number(monthlyPayment, { maximumFractionDigits: 2 })
          }
          onValueChange={handleMonthlyPaymentChange}
        />
      </div>
    </>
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
