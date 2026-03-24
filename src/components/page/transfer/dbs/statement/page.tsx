"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import MoneySpan from "@/components/atom/money-span";
import { fetchStatement } from "@/actions/transfer/dbs";
import { processResponse } from "@/lib/utils/client";
import { DbsStatement, DbsStatementResponse } from "@/lib/data/types";
import _ from "lodash";
import { Fragment, useEffect, useState } from "react";
import { Chip } from "@heroui/react";
import { useTranslations } from "next-intl";
import MainSkeleton from "@/components/atom/skeleton";
import { NAV_BAR_HEIGHT } from "@/global";
import { AuthError } from "@/lib/utils";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Cell from "@/components/atom/table-cell";
import Head from "@/components/atom/table-header";
export default function DbsStatementTable() {
  const [dbsStatement, setDbsStatement] = useState<DbsStatementResponse>([]);
  const [loading, setIsLoading] = useState(false);
  const t = useTranslations("transfer");
  const { push } = useRouter();
  useEffect(() => {
    setIsLoading(true);
    fetchStatement()
      .then((rsp) => {
        const response = processResponse(rsp) as DbsStatementResponse;
        if (Array.isArray(response)) {
          setDbsStatement(response);
        } else {
          setDbsStatement([]);
        }
      })
      .catch((e) => {
        if (e instanceof AuthError) {
          push("/login");
        } else if (e instanceof Error) {
          toast.error(e.message);
        } else if (!!e) {
          toast.error(e as string);
        }
      })
      .finally(() => setIsLoading(false));
  }, [push]);
  const groupedData = _.groupBy(
    dbsStatement,
    (item) => item.CREATED_AT.split("T")[0],
  );
  return (
    <>
      {loading ? (
        <MainSkeleton />
      ) : (
        <DbsStatementHeader className="border rounded w-full">
          <TableBody>
            {dbsStatement?.length === 0 ? (
              <TableRow>
                <TableCell className="h-48 text-center">
                  {t("list-empty")}
                </TableCell>
              </TableRow>
            ) : (
              Object.entries(groupedData).map(
                ([date, transactions]: [string, DbsStatement[]]) => {
                  return (
                    <Fragment key={`group-${date}`}>
                      <TableRow className="border-b-1 border-b-content3">
                        <TableCell colSpan={9}>
                          <span className="font-semibold">{date}</span>
                        </TableCell>
                      </TableRow>
                      {transactions.map((item, index) => {
                        const [datePart, timePart] = item.CREATED_AT.split("T");
                        const time = timePart.split(".")[0];
                        return (
                          <TableRow
                            key={index}
                            className="h-[50px] hover:bg-content2 hover:border-b hover:border-b-primary cursor-pointer transition-colors font-semibold"
                          >
                            <Cell className={`text-content6`}>{time}</Cell>
                            <Cell>
                              <MoneySpan
                                decimalSameStyle
                                currency={item.REMIT_CCY}
                              >
                                {item.REMIT_AMT}
                              </MoneySpan>
                            </Cell>
                            {/* <Cell>
                              <MoneySpan
                                decimalSameStyle
                                currency={item.REMIT_CCY}
                              >
                                {item.REMIT_AMT}
                              </MoneySpan>
                            </Cell>
                            <Cell>
                              <MoneySpan
                                decimalSameStyle
                                currency={item.REMIT_CCY}
                              >
                                {item.REMIT_AMT}
                              </MoneySpan>
                            </Cell>
                            <Cell>
                              <MoneySpan
                                decimalSameStyle
                                currency={item.REMIT_CCY}
                              >
                                {item.REMIT_AMT}
                              </MoneySpan>
                            </Cell>
                            <Cell>
                              <MoneySpan
                                decimalSameStyle
                                currency={item.REMIT_CCY}
                              >
                                {item.REMIT_AMT}
                              </MoneySpan>
                            </Cell> */}
                            <Cell>{item.ACNT_CODE}</Cell>
                            <Cell>{item.BENE_BANK_CTRY}</Cell>
                            <Cell>{item.BENE_ACCT_NO}</Cell>
                            <Cell>
                              <Chip
                                variant="flat"
                                color={`${item.STATUS === "OPEN" ? "default" : item.STATUS === "CANCELLED" ? "danger" : "success"}`}
                              >
                                {item.STATUS}
                              </Chip>
                            </Cell>
                            <Cell>{item.DESCRIPTION}</Cell>
                          </TableRow>
                        );
                      })}
                    </Fragment>
                  );
                },
              )
            )}
          </TableBody>
        </DbsStatementHeader>
      )}
    </>
  );
}
function DbsStatementHeader({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const t = useTranslations("transfer");
  return (
    <Table className={className}>
      <TableHeader className={`sticky top-[${NAV_BAR_HEIGHT}px]`}>
        <TableRow>
          <Head>{t("date")}</Head>
          <Head>{t("dbs.amount")}</Head>
          {/* <Head>{t("dbs.amount-account-currency")}</Head>
          <Head>{t("dbs.fee")}</Head>
          <Head>{t("dbs.fee-exchange-rate")}</Head>
          <Head>{t("dbs.transaction-exchange-rate")}</Head> */}
          <Head>{t("sender")}</Head>
          <Head>{t("receiver")}</Head>
          <Head>{t("dbs.country")}</Head>
          <Head>{t("status")}</Head>
          <Head>{t("description")}</Head>
        </TableRow>
      </TableHeader>
      {children}
    </Table>
  );
}
