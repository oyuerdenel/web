import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import PageClient from "./page-client";

export default function Page(props: any) {
  const PageWithTranslations = WithTranslationsProvider(PageClient, [
    "global",
    "transfer",
    "invoice",
  ]);
  return <PageWithTranslations {...props} />;
}
