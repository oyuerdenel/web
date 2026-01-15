"use client";
import { useEffect } from "react";
import { type Selection, type SelectProps } from "@heroui/react";
import { useCurrencies } from "../context/currencies";
import CurrencyBaseSelect from "./currency-select-base";
import { useTranslations } from "next-intl";

export default function CurrencySelect({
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
    <CurrencyBaseSelect
      label={t("ticket.currency")}
      isLoading={!currencies}
      currencies={(currencies ?? []).map((c) => ({ code: c.code }))}
      onSelectionChange={onSelectionChange}
      {...props}
    />
  );
}
