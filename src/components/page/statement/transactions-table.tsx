import { ModifiedStatementResponse } from "@/lib/data/types";
import { Transaction } from "@/lib/data/types";
import { Fragment } from "react";
import { cn } from "@nextui-org/react";
import {
  TableBody,
  TableCell,
  TableFooter,
  TableRow,
} from "@/components/ui/table";
import StatementHeader, { TableWidth } from "./statement-header";
import { useTranslations } from "next-intl";
import { SensitivityMoneySpan } from "@/components/atom/money-span";
import AccountData from "@/components/molecules/account-data";
import withCutString from "@/components/atom/with-cut-string";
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
  const ShortenedSpan = withCutString((props: any) => <span {...props} />);

  return (
    <StatementHeader className={className} showFrom={showFrom}>
      <TableBody>
        {transactions?.length > 0 ? (
          <>
            {Object.entries(groupedData).map(
              ([date, transactions]: [string, Transaction[]]) => {
                return (
                  <Fragment key={`group-${date}`}>
                    <TableRow className="border-b-1 border-b-content3">
                      <TableCell colSpan={9}>
                        <span className="font-semibold">{date}</span>
                      </TableCell>
                    </TableRow>
                    {transactions.map((transaction) => (
                      <TableRow
                        className="border-b-1 border-b-content2 group"
                        key={transaction.jrno}
                      >
                        <TableCell
                          className={`${TableWidth.time} text-content6 group-hover:bg-content2 group-hover:rounded-bl group-hover:border-b group-hover:border-b-primary`}
                        >
                          {transaction.time}
                        </TableCell>
                        {showFrom && (
                          <TableCell
                            className={`${TableWidth.account_name2}  group-hover:bg-content2 group-hover:border-b group-hover:border-b-primary w-20`}
                          >
                            <AccountData
                              name={transaction.acc_name}
                              disableActions
                            >
                              {transaction.acc_no}
                            </AccountData>
                          </TableCell>
                        )}
                        <TableCell
                          className={`${TableWidth.account_name}  group-hover:bg-content2 group-hover:border-b font-semibold group-hover:border-b-primary w-20`}
                        >
                          <AccountData
                            name={transaction.tofrom_acc_name}
                            icon={transaction.logo_url}
                            bank={transaction.tofrom_bank_name}
                          >
                            {transaction.tofrom_acc_no}
                          </AccountData>
                        </TableCell>
                        <TableCell
                          className={`${TableWidth.description} font-semibold group-hover:bg-content2 group-hover:border-b group-hover:border-b-primary`}
                        >
                          <ShortenedSpan maxLength={150}>
                            {transaction.description}
                          </ShortenedSpan>
                        </TableCell>
                        <TableCell
                          className={`${TableWidth.account_name}  group-hover:bg-content2 group-hover:border-b group-hover:border-b-primary w-20`}
                        >
                          {transaction.currency}
                        </TableCell>
                        <TableCell
                          className={` ${TableWidth.debit} text-right group-hover:bg-content2 group-hover:border-b group-hover:border-b-primary`}
                        >
                          {transaction.debit == 0 ? (
                            "-"
                          ) : (
                            <TransactionAmount
                              balance={transaction.balance_after}
                              className="group-hover:font-bold"
                            >
                              {transaction.debit}
                            </TransactionAmount>
                          )}
                        </TableCell>
                        <TableCell
                          className={`${TableWidth.credit} text-right group-hover:bg-content2 group-hover:border-b group-hover:border-b-primary`}
                        >
                          {transaction.credit == 0 ? (
                            "-"
                          ) : (
                            <TransactionAmount
                              balance={transaction.balance_after}
                              className="group-hover:text-danger group-hover:font-bold"
                            >
                              {-transaction.credit}
                            </TransactionAmount>
                          )}
                        </TableCell>
                        <TableCell
                          className={`${TableWidth.credit} font-semibold text-right group-hover:bg-content2 group-hover:rounded-br group-hover:border-b group-hover:border-b-primary`}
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
        <TableCell colSpan={showFrom ? 5 : 4}></TableCell>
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
            {totalExpense}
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
        <TableCell colSpan={showFrom ? 4 : 3}></TableCell>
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

function TransactionAmount({
  children,
  currency = "",
  className = "",
  balance,
}: {
  children: number;
  currency?: string;
  balance: number;
  className?: string;
}) {
  const t = useTranslations("statement");
  return (
    <SensitivityMoneySpan
      currency={currency}
      showPositiveSign
      className={cn(
        children > 0 ? "text-success" : "text-default-700",
        "font-semi",
        className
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
