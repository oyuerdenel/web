import PageTitle from "@/components/atom/page-title";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import Calc from "@/components/organism/calc";
import { useTranslations } from "next-intl";

export default function Page() {
  const t = useTranslations("global");
  const TranslatedCalc = WithTranslationsProvider(Calc, ["global"]);
  return (
    <div className="max-w-2xl">
      <PageTitle>{t("calculator")}</PageTitle>
      <TranslatedCalc />
    </div>
  );
}
