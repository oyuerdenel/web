import { fetchTicketHistory } from "@/actions/ticket/history"
import { TicketHistoryResponse } from "@/lib/data/types"
import { AuthError, processResponse } from "@/lib/utils"
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import TicketHistoryList from "./history-table";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
export default async function TicketHistoryPage(){
    const TicketHistoryListTranslation = WithTranslationsProvider(TicketHistoryList, [
        "transfer",
    ]);
    let history : TicketHistoryResponse;
    try{
        history = processResponse(await fetchTicketHistory()) as TicketHistoryResponse;
        const t = await getTranslations("transfer");
        return(
            <div className="inline-block p-md bg-background rounded-lg">
                <div className="font-semibold text-lg pb-md">
                    {t("ticket.ticket-history")}
                </div>
                <div className="border rounded border-content2">
                    <TicketHistoryListTranslation history={history} />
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