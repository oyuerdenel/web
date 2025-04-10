"use client"

import { useTranslations } from "next-intl";

export default function ListEmpty() {
  const t = useTranslations("global");
  return <span>{t("list-empty")}</span>;
}