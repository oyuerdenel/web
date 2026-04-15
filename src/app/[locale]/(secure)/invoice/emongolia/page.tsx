
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import PageClient from "./page-client";

export default async function Page(props: any) {

  const PageWithTranslations = WithTranslationsProvider(PageClient, [
    "global",
    "transfer",
    "invoice",
    "emongolia",
    "bpay",
  ]);

  return <PageWithTranslations {...props}/>;
}
