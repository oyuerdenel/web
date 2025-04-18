import { fetchTicketHistory } from "@/actions/ticket/history"
import { TicketHistoryResponse } from "@/lib/data/types"
import { AuthError, formatIban, processResponse } from "@/lib/utils"
import { redirect } from "next/navigation";
import HistoryListHeader, { TableWidth } from "./history-header";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { getTranslations } from "next-intl/server";
import SubtitledData from "@/components/atom/subtitle-data";
import MoneySpan from "@/components/atom/money-span";
import HistoryHeader from "./history-header";
export default async function TicketHistory({}){
    let history : TicketHistoryResponse;
    try{
        history = processResponse(await fetchTicketHistory()) as TicketHistoryResponse;
        const t = await getTranslations("transfer");
        const t_statement = await getTranslations("statement")
        return(
            <div className="inline-block p-md bg-background rounded-lg">
                <div className="font-semibold text-lg pb-md">
                    {t("ticket.ticket-history")}
                </div>
                <div className="border rounded border-content2">
                    <HistoryHeader>
                        <TableBody>
                            {
                                history?.history?.length > 0 ? (
                                    <>
                                        {history?.history?.map((item,index)=>(
                                            <TableRow key={index}>
                                                <TableCell className={`${TableWidth.date}`}>
                                                    {item.deal_date}
                                                </TableCell>
                                                <TableCell className={`${TableWidth.deal_code}`}>
                                                    {item.deal_code}
                                                </TableCell>
                                                <TableCell className={`${TableWidth.buy}`}>
                                                    <SubtitledData
                                                        subtitle={item.buy_rate==1?item.buy_rate:<MoneySpan decimalSameStyle>{item.buy_rate}</MoneySpan>}
                                                    >
                                                        <MoneySpan decimalSameStyle currency={item.buy_curr_code}>{item.buy_amount}</MoneySpan>
                                                    </SubtitledData>
                                                </TableCell>
                                                <TableCell className={`${TableWidth.sell} text-end`}>
                                                    <SubtitledData
                                                        subtitle={item.sell_rate==1?item.sell_rate:<MoneySpan decimalSameStyle>{item.sell_rate}</MoneySpan>}
                                                    >
                                                        <MoneySpan decimalSameStyle currency={item.sell_curr_code}>{item.sell_amount}</MoneySpan>
                                                    </SubtitledData>
                                                </TableCell>
                                                <TableCell className={`${TableWidth.deal_code}`}>
                                                    {formatIban(item.buy_acnt_code)}
                                                </TableCell>
                                                <TableCell className={`${TableWidth.deal_code}`}>
                                                    {formatIban(item.sell_acnt_code)}
                                                </TableCell>
                                                <TableCell className={`${TableWidth.status}`}>
                                                    <div className={`${item.status === "OPEN" ? "bg-default-100" : item.status === "CANCELLED" ? "bg-success-100" : "bg-default-100"} rounded-xl px-sm py-xs`}>
                                                        {item.status_name}
                                                    </div>
                                                </TableCell>
                                                <TableCell className={`${TableWidth.description}`}>
                                                    {item.description}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </>
                                ) : (
                                    <TableRow>
                                        <TableCell className="h-48 text-center">{t_statement("empty")}</TableCell>
                                    </TableRow>
                                )
                            }
                        </TableBody>
                    </HistoryHeader>
                </div>
            </div>
        )
    } catch (e){
        if (e instanceof AuthError) {
            redirect("/transfer");
        } else {
            throw e;
        }
    }
}