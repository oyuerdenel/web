import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import Main from "@/components/page/invoice/main";

export default function Page({}) {
  const TranslatedMain = WithTranslationsProvider(Main, [
    "transfer",
    "invoice",
  ]);

  return <TranslatedMain />;
}
