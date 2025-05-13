import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import { Suspense} from "react";
import TicketForm from "../../../../../components/page/ticket/request/form";
import HistorySkeleton from "../../../../../components/page/ticket/history/history-skeleton";
import TicketHistoryPage from "../../../../../components/page/ticket/history/history";
export default function Page(){
    const TicketFormTranslations = WithTranslationsProvider(TicketForm, [
        "transfer",
        "global"
    ]);
    return(
        <div className="-m-sm sm:-m-md bg-content2 w-full p-lg rounded-lg">
            <div className="flex flex-col sm:flex-col md:flex-row gap-md mb-lg">
                <TicketFormTranslations/>
                {/* <div className="basis-1/3">
                    <ExchangesRates/>
                </div> */}
            </div>
            <div className="bg-background inline-block rounded-lg">
                <Suspense fallback={<HistorySkeleton/>}>
                    <TicketHistoryPage/>
                </Suspense>
            </div>
        </div>
    )
}
