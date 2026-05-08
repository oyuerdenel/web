import TitleSection from "@/components/atom/title-section";
import { useTranslations } from "next-intl";
import AccountSelect, { AccountSelectProps } from "./account-select";

export default function SenderAccountSelect({
  ...props
}: AccountSelectProps) {
  const t = useTranslations("transfer");
  return (
    <>
      <TitleSection>{t("outgoing-account")}</TitleSection>
      <AccountSelect
        showBalance={true}
        showCurr={true}
        {...props}
      />
    </>
  );
}
