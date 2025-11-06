import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import DBS from "@/components/page/transfer/dbs/form";
import Test from "@/components/page/transfer/dbs/test";

export default function Page(){
    const TranslatedDbsForm = WithTranslationsProvider(DBS, [
        "global",
        "transfer",
    ]);
    return <TranslatedDbsForm/>
}