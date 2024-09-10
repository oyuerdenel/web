import { ModifiedStatementResponse } from "@/lib/data/types";
import { Transaction } from "@/lib/data/types";
import { Fragment } from "react";
import { cn, Image, Tab } from "@nextui-org/react";
import {
  TableBody,
  TableCell,
  TableFooter,
  TableRow,
} from "@/components/ui/table";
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
                          className={`${TableWidth.credit} text-right`}
                        >
                          <SensitivityMoneySpan
                            decimal="display"
                            currency={transaction.currency}
                          >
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
      <TableFooter>
        <TableRow>
          <TableCell colSpan={showFrom ? 3 : 2}></TableCell>
          <TableCell className="text-end">
            <SensitivityMoneySpan
              decimal="display"
              className={"font-bold text-content6"}
            >
              {transactionsResponse.total_balance_before}
            </SensitivityMoneySpan>
          </TableCell>
          <TableCell className="text-end">
            <SensitivityMoneySpan
              decimal="display"
              showPositiveSign
              className={"text-success-600 font-bold"}
            >
              {transactionsResponse.income}
            </SensitivityMoneySpan>
          </TableCell>
          <TableCell className="text-end">
            <SensitivityMoneySpan
              decimal="display"
              className={"text-content6 font-bold"}
            >
              {-transactionsResponse.expenses}
            </SensitivityMoneySpan>
          </TableCell>
          <TableCell className="text-end">
            <SensitivityMoneySpan
              decimal="display"
              className={"text-content6 font-bold"}
            >
              {transactionsResponse.total_balance_after}
            </SensitivityMoneySpan>
          </TableCell>
        </TableRow>
      </TableFooter>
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
    <SensitivityMoneySpan
      decimal="optional"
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
