import { fetchTicketHistory } from "@/actions/ticket"
import { TicketHistoryResponse } from "@/lib/data/types"
import { AuthError, processResponse } from "@/lib/utils"
import { redirect } from "next/navigation";
import TicketHistoryList from "./history-table";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
export default async function TicketHistoryPage(){
    const TicketHistoryListTranslation = WithTranslationsProvider(TicketHistoryList, [
        "transfer",
    ]);
    let history : TicketHistoryResponse;
    try{
        history = processResponse(await fetchTicketHistory()) as TicketHistoryResponse;
        return(
            <TicketHistoryListTranslation history={history} />
        )
    } catch (e){
        if (e instanceof AuthError) {
            redirect("/transfer");
        } else {
            throw e;
        }
    }
}