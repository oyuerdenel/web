
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/auth.config";
import { redirect } from "next/navigation";
import { Suspense} from "react";
import RecentTransactionsSkeleton from "@/components/page/accounts/recent-transactions-skeleton";
import TicketHistory from "./history/history";
export default async function Page(){
    const session = await getServerSession(authOptions);
    if (!session) redirect("/login");
    return(
        <div className="bg-content1 w-full p-md gap-md">
            <div className="flex flex-row gap-md pb-md">
                Хэлцэл хийнэ
                <div className="basis-1/3">
                    Exchange Rate
                </div>
            </div>
            <div>
                <Suspense fallback={<RecentTransactionsSkeleton showFrom />}>
                    <TicketHistory/>
                </Suspense>
            </div>
        </div>
    )
}