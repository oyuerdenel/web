"use client";
import { useEffect } from "react";
import { type SelectProps } from "@heroui/react";
import { useCurrencies } from "../context/currencies";
import { useTranslations } from "next-intl";
import CurrencySelect from "./currency-select";

export default function CurrencySelectWithData({
  value,
  onSelectionChange,
  ...props
}: Omit<SelectProps, "children"> & {
  value?: string;
}) {
  const { currencies, load } = useCurrencies();
  const t = useTranslations("transfer");

  useEffect(() => {
    load();
  }, [load]);

  return (
    <CurrencySelect
      value={value}
      label={t("ticket.currency")}
      isLoading={!currencies}
      currencies={(currencies ?? []).map((c) => ({ code: c.code }))}
      onSelectionChange={onSelectionChange}
      {...props}
    />
  );
}
