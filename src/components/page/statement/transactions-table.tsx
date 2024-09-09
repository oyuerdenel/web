import { ModifiedStatementResponse } from "@/lib/data/types";
import { Transaction } from "@/lib/data/types";
import { Fragment } from "react";
import { Image } from "@nextui-org/react";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import StatementHeader, { TableWidth } from "./statement-header";
import { getTranslations } from "next-intl/server";
import { useFormatter, useTranslations } from "next-intl";
import Span from "@/components/atom/sensitive-span";
import { SensitivityMoneySpan } from "@/components/atom/money-span";
const lodash = require("lodash");

export default async function TransactionsTable({
  className,
  showFrom = false,
  transactionsResponse,
}: {
  className?: string;
  showFrom?: boolean;
  transactionsResponse: ModifiedStatementResponse;
}) {
  const t = await getTranslations("statement");

  transactionsResponse.groupedData = lodash.groupBy(
    transactionsResponse.transactions,
    "date"
  );

  return (
    <StatementHeader className={className} showFrom={showFrom}>
      <TableBody>
        {transactionsResponse?.transactions?.length > 0 ? (
          <>
            {Object.entries(transactionsResponse.groupedData).map(
              ([date, transactions]: [string, Transaction[]]) => {
                return (
                  <Fragment key={`group-${date}`}>
                    <TableRow className="border-b-1 border-b-content2">
                      <TableCell colSpan={9}>
                        <span className="leading-6">{date}</span>
                      </TableCell>
                    </TableRow>
                    {transactions.map((transaction) => (
                      <TableRow
                        className="border-b-1 border-b-content2"
                        key={transaction.jrno}
                      >
                        <TableCell className={`${TableWidth.time}`}>
                          {transaction.time}
                        </TableCell>
                        {showFrom && (
                          <TableCell className={`${TableWidth.account_no}`}>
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
                              currency={transaction.currency}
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
                              currency={transaction.currency}
                            >
                              {-transaction.credit}
                            </TransactionAmount>
                          )}
                        </TableCell>
                        <TableCell
                          className={`${TableWidth.balance_after} text-right`}
                        >
                          <SensitivityMoneySpan>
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
    </StatementHeader>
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
    <div className="flex flex-col items-end">
      <SensitivityMoneySpan
        decimal="optional"
        currency={currency}
        className={children > 0 ? "text-success-600" : ""}
      >
        {children}
      </SensitivityMoneySpan>
      <div className="flex flex-row items-center gap-1 text-sm text-content6">
        <span className="capitalize">
          {t("balance")}:{" "}
        </span>
        <SensitivityMoneySpan currency={currency}>
          {balance}
        </SensitivityMoneySpan>
      </div>
    </div>
  );
}
