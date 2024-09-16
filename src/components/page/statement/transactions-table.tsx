import { ModifiedStatementResponse } from "@/lib/data/types";
import { Transaction } from "@/lib/data/types";
import { Fragment } from "react";
import { cn, Image } from "@nextui-org/react";
import {
  TableBody,
  TableCell,
  TableFooter,
  TableRow,
} from "@/components/ui/table";
import StatementHeader, { TableWidth } from "./statement-header";
import { useTranslations } from "next-intl";
import { SensitivityMoneySpan } from "@/components/atom/money-span";
const lodash = require("lodash");

export default function TransactionsTable({
  className,
  showFrom = false,
  transactionsResponse,
  transactions = [],
  filtered = false,
}: {
  className?: string;
  showFrom?: boolean;
  transactionsResponse: ModifiedStatementResponse;
  transactions?: Transaction[];
  filtered?: boolean;
}) {
  const t = useTranslations("statement");

  const groupedData: [] = lodash.groupBy(transactions, "date");

  return (
    <StatementHeader className={className} showFrom={showFrom}>
      <TableBody>
        {transactions?.length > 0 ? (
          <>
            {Object.entries(groupedData).map(
              ([date, transactions]: [string, Transaction[]]) => {
                return (
                  <Fragment key={`group-${date}`}>
                    <TableRow className="border-b-1 border-b-content2">
                      <TableCell colSpan={9} className="px-md">
                        <span className="leading-6">{date}</span>
                      </TableCell>
                    </TableRow>
                    {transactions.map((transaction) => (
                      <TableRow
                        className="border-b-1 border-b-content2"
                        key={transaction.jrno}
                      >
                        <TableCell
                          className={`${TableWidth.time} pl-xl text-content6 text-sm`}
                        >
                          {transaction.time}
                        </TableCell>
                        {showFrom && (
                          <TableCell className={`${TableWidth.account_name2}`}>
                            <AccountData name={transaction.acc_name}>
                              {transaction.acc_no}
                            </AccountData>
                          </TableCell>
                        )}
                        <TableCell className={`${TableWidth.account_name}`}>
                          <AccountData
                            name={transaction.tofrom_acc_name}
                            icon={transaction.logo_url}
                            bank={transaction.tofrom_bank_name}
                          >
                            {transaction.tofrom_acc_no}
                          </AccountData>
                        </TableCell>
                        <TableCell className={`${TableWidth.description}`}>
                          {transaction.description}
                        </TableCell>
                        <TableCell
                          className={` ${TableWidth.debit} text-right`}
                        >
                          {transaction.debit == 0 ? (
                            "-"
                          ) : (
                            <TransactionAmount
                              balance={transaction.balance_after}
                            >
                              {transaction.debit}
                            </TransactionAmount>
                          )}
                        </TableCell>
                        <TableCell
                          className={`${TableWidth.credit} text-right`}
                        >
                          {transaction.credit == 0 ? (
                            "-"
                          ) : (
                            <TransactionAmount
                              balance={transaction.balance_after}
                            >
                              {-transaction.credit}
                            </TransactionAmount>
                          )}
                        </TableCell>
                        <TableCell
                          className={`${TableWidth.credit} text-right`}
                        >
                          <SensitivityMoneySpan decimal="display">
                            {transaction.balance_after}
                          </SensitivityMoneySpan>
                        </TableCell>
                      </TableRow>
                    ))}
                  </Fragment>
                );
              }
            )}
          </>
        ) : (
          <TableRow>
            <TableCell className="h-48 text-center">{t("empty")}</TableCell>
          </TableRow>
        )}
      </TableBody>
      {filtered && (
        <FilteredFooter
          totalIncome={transactions.reduce(
            (total, txn) => txn.debit + total,
            0
          )}
          totalExpense={
            -1 * transactions.reduce((total, txn) => txn.credit + total, 0)
          }
          balance={transactions.reduce(
            (total, txn) => txn.debit - txn.credit + total,
            0
          )}
          showFrom={showFrom}
        />
      )}
      {!filtered && (
        <NonFilteredFooter
          transactionsResponse={transactionsResponse}
          showFrom={showFrom}
        />
      )}
    </StatementHeader>
  );
}

function FilteredFooter({
  totalIncome,
  totalExpense,
  balance,
  showFrom = false,
}: {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  showFrom?: boolean;
}) {
  const t = useTranslations("statement");

  return (
    <TableFooter>
      <TableRow>
        <TableCell colSpan={showFrom ? 4 : 3}></TableCell>
        <TableCell className="text-end">
          <FooterAmount
            className={"text-success-600"}
            label={t("total-income")}
          >
            {totalIncome}
          </FooterAmount>
        </TableCell>
        <TableCell className="text-end">
          <FooterAmount className={""} label={t("total-expense")}>
            {totalExpense === -0 ? 0 : totalExpense}
          </FooterAmount>
        </TableCell>
        <TableCell className="text-end">
          <FooterAmount label={t("balance")}>{balance}</FooterAmount>
        </TableCell>
      </TableRow>
    </TableFooter>
  );
}

function NonFilteredFooter({
  transactionsResponse,
  showFrom = false,
}: {
  transactionsResponse: ModifiedStatementResponse;
  showFrom?: boolean;
}) {
  const t = useTranslations("statement");

  return (
    <TableFooter>
      <TableRow>
        <TableCell colSpan={showFrom ? 3 : 2}></TableCell>
        <TableCell className="text-end">
          <FooterAmount label={t("opening-balance")}>
            {transactionsResponse.total_balance_before}
          </FooterAmount>
        </TableCell>
        <TableCell className="text-end">
          <FooterAmount
            className={"text-success-600"}
            label={t("total-income")}
          >
            {transactionsResponse.income}
          </FooterAmount>
        </TableCell>
        <TableCell className="text-end">
          <FooterAmount className={""} label={t("total-expense")}>
            {-transactionsResponse.expenses}
          </FooterAmount>
        </TableCell>
        <TableCell className="text-end">
          <FooterAmount label={t("closing-balance")}>
            {transactionsResponse.total_balance_after}
          </FooterAmount>
        </TableCell>
      </TableRow>
    </TableFooter>
  );
}

function AccountData({
  children,
  name,
  icon,
  bank,
}: {
  children: string;
  name: string;
  icon?: string;
  bank?: string;
}) {
  return (
    <div className="flex flex-col">
      <div className="flex flex-row items-center gap-1">
        {icon && (
          <Image alt={bank} className="w-4 h-4 object-contain" src={icon} />
        )}
        <span>{children}</span>
      </div>
      <span className="text-sm capitalize text-content6">{name}</span>
    </div>
  );
}

function TransactionAmount({
  children,
  currency = "",
  balance,
}: {
  children: number;
  currency?: string;
  balance: number;
}) {
  const t = useTranslations("statement");
  return (
    <SensitivityMoneySpan
      currency={currency}
      showPositiveSign
      className={cn(
        children > 0 ? "text-success-600" : "text-content6",
        "font-bold"
      )}
    >
      {children}
    </SensitivityMoneySpan>
  );
}

function FooterAmount({
  children,
  currency = "",
  label,
  className = "",
  decimal = "display",
}: {
  children: number;
  currency?: string;
  label?: string;
  className?: string;
  decimal?: string;
}) {
  const t = useTranslations("statement");
  return (
    <div className="flex flex-col items-end">
      {label && (
        <span className="text-sm font-medium text-default-900">{label}</span>
      )}
      <SensitivityMoneySpan
        decimal={decimal}
        currency={currency}
        showPositiveSign
        className={cn("font-bold text-content6", className)}
      >
        {children}
      </SensitivityMoneySpan>
    </div>
  );
}
