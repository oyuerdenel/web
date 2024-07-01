import {
  Button,
  Input,
  Modal,
  ModalBody,
  ModalContent,
} from "@nextui-org/react";
import { useEffect, useState } from "react";
import { useFormatter } from "next-intl";
import {
  Table,
  TableHead,
  TableBody,
  TableHeader,
  TableRow,
  TableCell,
} from "../ui/table";

type MonthlyPayment = {
  principal: number;
  interest: number;
  balance: number;
};

export default function Calc() {
  const format = useFormatter();
  const [principal, setPrincipal] = useState(0);
  const [monthlyInterest, setMonthlyInterest] = useState(0);
  const [annualInterest, setAnnualInterest] = useState(0);
  const [months, setMonths] = useState(0);
  const [years, setYears] = useState(0);
  const [monthlyPayment, setMonthlyPayment] = useState(0);
  const [displayDetails, toggleDetails] = useState(false);
  const [monthlyPayments, setMonthlyPayments] = useState(
    [] as MonthlyPayment[]
  );
  const [totalInterest, setTotalInterest] = useState(0);

  useEffect(() => {
    if (displayDetails) {
      let balance = principal;
      let totalInterestPaid = 0;
      const payments = [];
      for (var i = 0; i < months; i++) {
        const interest = (balance * monthlyInterest) / 100;
        const principal = monthlyPayment - interest;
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
  }, [displayDetails]);

  const handleSetMonthlyPayment = (value: number) => {
    setMonthlyPayment(value);
    setTotalInterest(0);
  };

  const handlePrincipalChange = (value: string) => {
    var _principal = +value.replaceAll(",", "");
    _principal = isNaN(_principal) ? 0 : _principal;
    setPrincipal(_principal);
    handleSetMonthlyPayment(
      calculateMonthlyPayment(_principal, annualInterest, years)
    );
  };

  const handleYearlyInterestChange = (value: string) => {
    var _annual = +value.replaceAll(",", "");
    _annual = isNaN(_annual) ? 0 : _annual;
    setAnnualInterest(_annual);
    setMonthlyInterest(_annual / 12);
    handleSetMonthlyPayment(calculateMonthlyPayment(principal, _annual, years));
  };

  const handleMonthlyInterestChange = (value: string) => {
    var _monthly = +value.replaceAll(",", "");
    _monthly = isNaN(_monthly) ? 0 : _monthly;
    setAnnualInterest(_monthly * 12);
    setMonthlyInterest(_monthly);
    handleSetMonthlyPayment(
      calculateMonthlyPayment(principal, _monthly * 12, years)
    );
  };

  const handleMonthsChange = (value: string) => {
    var _months = +value.replaceAll(",", "");
    _months = isNaN(_months) ? 0 : _months;
    setMonths(_months);
    setYears(_months / 12);
    handleSetMonthlyPayment(
      calculateMonthlyPayment(principal, annualInterest, _months / 12)
    );
  };

  const handleYearsChange = (value: string) => {
    var _years = +value.replaceAll(",", "");
    _years = isNaN(_years) ? 0 : _years;
    setMonths(_years * 12);
    setYears(_years);
    handleSetMonthlyPayment(
      calculateMonthlyPayment(principal, annualInterest, _years)
    );
  };

  const handleMonthlyPaymentChange = (value: string) => {
    var _monthly = +value.replaceAll(",", "");
    _monthly = isNaN(_monthly) ? 0 : _monthly;
    handleSetMonthlyPayment(_monthly);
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
        <Button
          onPress={() => {
            toggleDetails(true);
          }}
        >
          Дэлгэрэнгүй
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
              Нийт төлөх хүү:{" "}
              {format.number(totalInterest, { maximumFractionDigits: 0 })}
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-center">жил</TableHead>
                  <TableHead className="text-center">сар</TableHead>
                  <TableHead className="text-end">хүү</TableHead>
                  <TableHead className="text-end">үндсэн</TableHead>
                  <TableHead className="text-end">үлдэгдэл</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {monthlyPayments.map((p, i) => (
                  <TableRow key={`month${i}`}>
                    {i % 12 == 0 && (
                      <TableCell rowSpan={months - i > 12 ? 12 : months - i}>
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
