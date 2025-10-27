"use client";
import PageTitle from "@/components/atom/page-title";
import { Calc } from "@/components/molecules/calculator";
import { useTranslations } from "next-intl";
export default function Page() {
  const t = useTranslations("global");
  return (
    <div className="max-w-2xl">
      <PageTitle>{t("calculator")}</PageTitle>
      <Calc />
    </div>
  );
}

