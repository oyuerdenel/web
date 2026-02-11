import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import { Suspense} from "react";
import TicketForm from "../../../../../components/page/ticket/request/form";
import TicketHistoryPage from "../../../../../components/page/ticket/history/history";
import MainSkeleton from "@/components/atom/skeleton";
import { useTranslations } from "next-intl";
export default function Page(){
    const TicketFormTranslations = WithTranslationsProvider(TicketForm, [
        "transfer",
        "global"
    ]);
    const t = useTranslations("transfer");
    return(
        <div className="w-full">
            <div className="flex flex-col sm:flex-col md:flex-row gap-md mb-lg">
                <TicketFormTranslations/>
                {/* <div className="basis-1/3">
                    <ExchangesRates/>
                </div> */}
            </div>
            <div className="bg-background w-full rounded-lg p-md border-collapse">
                <div className="font-semibold text-lg pb-md">
                    {t("ticket.ticket-history")}
                </div>
                <div>
                    <Suspense fallback={<MainSkeleton/>}>
                        <TicketHistoryPage/>
                    </Suspense>
                </div>
            </div>
        </div>
    )
}
