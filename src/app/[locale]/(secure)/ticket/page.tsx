
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/auth.config";
import { redirect } from "next/navigation";
import TicketForm from "./request/form";
import { getTranslations } from "next-intl/server";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import { Suspense} from "react";
import RecentTransactionsSkeleton from "@/components/page/accounts/recent-transactions-skeleton";
import TicketHistory from "./history/history";
import ExchangesRates from "@/components/organism/exrates";
import HistorySkeleton from "./history/history-skeleton";
export default async function Page(){
    const session = await getServerSession(authOptions);
    if (!session) redirect("/login");
    const t = await getTranslations("transfer");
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
                    <TicketHistory/>
                </Suspense>
            </div>
        </div>
    )
}