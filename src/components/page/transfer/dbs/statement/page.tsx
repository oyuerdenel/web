"use client"
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import HistoryHeader, { TableWidth } from "../../../ticket/history/history-header";
import MoneySpan from "@/components/atom/money-span";
import { fetchStatement } from "@/actions/transfer/dbs";
import { processResponse } from "@/lib/utils/client";
import { DbsStatement, DbsStatementResponse } from "@/lib/data/types";
import _ from "lodash";
import { Fragment, useEffect, useState } from "react";
import { Chip } from "@heroui/react";
import { useTranslations } from "next-intl";
import HistorySkeleton from "@/components/page/ticket/history/history-skeleton";
export default function DbsStatementTable(){
    const [dbsStatement, setDbsStatement] = useState<DbsStatementResponse>([])
    const [loading, setIsLoading] = useState(false)
    const t = useTranslations("transfer");
    useEffect(() => {
        setIsLoading(true)
        fetchStatement().then((rsp) => {
          const response = processResponse(rsp) as DbsStatementResponse;
          setDbsStatement(response);
        }).finally(()=>setIsLoading(false));
      }, []);
    const groupedData = _.groupBy(dbsStatement,(item) =>item.CREATED_AT.split("T")[0] )
    return(
        <div className="p-md">
        {
            loading ? "Loading" :
            <HistoryHeader className="border rounded">
                <TableBody>
                    {
                        Object.entries(groupedData).map(
                            ([date, transactions]:[string,DbsStatement[]]) => {
                                return (
                                    <Fragment key={`group-${date}`}>
                                        <TableRow className="border-b-1 border-b-content3">
                                            <TableCell colSpan={9}>
                                            <span className="font-semibold">{date}</span>
                                            </TableCell>
                                        </TableRow>
                                        {transactions.map((item, index)=>{
                                            const [datePart, timePart] = item.CREATED_AT.split("T");
                                            const time = timePart.split(".")[0];
                                            return(
                                                <TableRow key={index} className="h-[50px] hover:bg-content2 hover:border-b hover:border-b-primary cursor-pointer transition-colors font-semibold">
                                                    <TableCell className={`${TableWidth.date} text-content6`}>
                                                        {time}
                                                    </TableCell>
                                                    <TableCell className={`${TableWidth.buy}`}>
                                                        <MoneySpan decimalSameStyle currency={item.REMIT_CCY}>{item.REMIT_AMT}</MoneySpan>
                                                    </TableCell>
                                                    <TableCell className={`${TableWidth.buy}`}>
                                                        <MoneySpan decimalSameStyle currency={item.REMIT_CCY}>{item.REMIT_AMT}</MoneySpan>
                                                    </TableCell>
                                                    <TableCell className={`${TableWidth.deal_code}`}>
                                                        {item.ACNT_CODE}
                                                    </TableCell>
                                                    <TableCell className={`${TableWidth.deal_code}`}>
                                                        {item.BENE_BANK_CTRY}
                                                    </TableCell>
                                                    <TableCell className={`${TableWidth.deal_code}`}>
                                                        {item.BENE_ACCT_NO}
                                                    </TableCell>
                                                    <TableCell className={`${TableWidth.status}`}>
                                                        <Chip variant="flat" color={`${item.STATUS === "OPEN" ? "default" : item.STATUS === "CANCELLED" ? "danger" : "success"}`}>
                                                            {item.STATUS}
                                                        </Chip>
                                                    </TableCell>
                                                    <TableCell className={`${TableWidth.description}`}>
                                                        {item.DESCRIPTION}
                                                    </TableCell>
                                                </TableRow>
                                            )})
                                        }
                                    </Fragment>
                                )
                            }
                        )
                    }
                </TableBody>
            </HistoryHeader>
        }
        </div>
    )
}