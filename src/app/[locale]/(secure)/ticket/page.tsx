import { getServerSession } from "next-auth";
import { authOptions } from "@/app/auth.config";
import { redirect } from "next/navigation";
import TicketForm from "./request/form";
import { getTranslations } from "next-intl/server";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
export default async function Page(){
    const session = await getServerSession(authOptions);
    if (!session) redirect("/login");
    const t = await getTranslations("transfer");
    const TicketFormTranslations = WithTranslationsProvider(TicketForm, [
        "global",
        "transfer",
      ]);
    return(
        <div className="bg-content1 w-full p-md gap-md">
            <div className="flex flex-row gap-md pb-md">
                Хэлцлийн хийн
                <div className="basis-1/3">
                    Валютын ханш
                </div>
            </div>
            <div>
                Хэлцлийн түүх
            </div>
        </div>
    )
}