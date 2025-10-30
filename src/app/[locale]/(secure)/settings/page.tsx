import PageTitle from "@/components/atom/page-title"
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import Settings from "@/components/organism/settings";
import ComingSoon from "@/components/page/coming-soon"
import { useTranslations } from "next-intl"

export default function Page() {
  const t = useTranslations("global");
  const TranslatedSettings = WithTranslationsProvider(Settings, [
    "global",
    "settings",
  ])
  return (
    <>
    <PageTitle>{t("settings")}</PageTitle>
    <TranslatedSettings />
    </>
  )
}