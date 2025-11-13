import { ModifiedStatementResponse } from "@/lib/data/types";
import { Transaction } from "@/lib/data/types";
import { Fragment } from "react";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import RecentTransactionsTableHeader, {
  TableWidth,
} from "./recent-transactions-table-header";
import { getTranslations } from "next-intl/server";
import { SensitivityMoneySpan } from "@/components/atom/money-span";

import NonTranslatedAccountData from "@/components/molecules/account-data";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import ShortenedSpan from "@/components/atom/shortened-span";
const lodash = require("lodash");

export default async function RecentTransactionsTable({
  className,
  showFrom = false,
  transactionsResponse,
}: {
  className?: string;
  showFrom?: boolean;
  transactionsResponse?: ModifiedStatementResponse;
}) {
  const t = await getTranslations("statement");

  const AccountData = WithTranslationsProvider(NonTranslatedAccountData, [
    "global",
    "statement",
  ]);

  if(transactionsResponse) {
    transactionsResponse.groupedData = lodash.groupBy(
      transactionsResponse.transactions,
      "date"
    );
  }

  return (
    <div>
      {/* <div className="my-sm ml-sm">
        Button
      </div> */}
      <RecentTransactionsTableHeader
        className="min-h-32 mt-sm overflow-x-auto flex-0 shrink-1 whitespace-nowrap border rounded border-content3 self-start"
        showFrom={showFrom}>
        <TableBody>
          {!!transactionsResponse && transactionsResponse?.transactions?.length > 0 ? (
            <>
              {Object.entries(transactionsResponse.groupedData).map(
                ([date, transactions]: [string, Transaction[]]) => {
                  return (
                    <Fragment key={`group-${date}`}>
                      <TableRow>
                        <TableCell colSpan={9}>
                          <span className="font-semibold">{date}</span>
                        </TableCell>
                      </TableRow>
                      {transactions.map((transaction,index) => (
                        <TableRow key={transaction.jrno} className={`${index % 2 === 0 && "bg-content1"}`}>
                          <TableCell className={`${TableWidth.time} text-content6`}>
                            {transaction.time}
                          </TableCell>
                          {showFrom && (
                            <TableCell className={`${TableWidth.account_no}`}>
                              <AccountData
                                name={transaction.acc_name}
                                disableActions
                                currency={transaction.currency}
                              >
                                {transaction.acc_no}
                              </AccountData>
                            </TableCell>
                          )}
                          <TableCell className={`${TableWidth.account_name}`}>
                            <AccountData
                              name={transaction.tofrom_acc_name}
                              icon={transaction.logo_url}
                              bank={transaction.tofrom_bank_name}
                              bankCode={transaction.tofrom_bank_name}
                            >
                              {transaction.tofrom_acc_no}
                            </AccountData>
                          </TableCell>
                          {!showFrom && (<TableCell
                            className={`${TableWidth.currency} text-center`}
                          >
                            {transaction.currency}
                          </TableCell>)}
                          <TableCell className={`${TableWidth.description}`}>
                            <ShortenedSpan maxLength={50}>
                              {transaction.description}
                            </ShortenedSpan>
                          </TableCell>
                          <TableCell
                            className={`text-success ${TableWidth.debit} text-right`}
                          >
                            {transaction.debit == 0 ? (
                              "-"
                            ) : (
                              <SensitivityMoneySpan decimal="optional">
                                {transaction.debit}
                              </SensitivityMoneySpan>
                            )}
                          </TableCell>
                          <TableCell
                            className={`text-danger-600 ${TableWidth.credit} text-right`}
                          >
                            {transaction.credit == 0 ? (
                              "-"
                            ) : (
                              <SensitivityMoneySpan decimal="optional">
                                {transaction.credit}
                              </SensitivityMoneySpan>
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
      </RecentTransactionsTableHeader>
    </div>
  );
}
