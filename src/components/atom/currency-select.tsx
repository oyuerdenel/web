"use client";
import React from "react";
import { SelectItem, SelectProps, SelectedItemProps } from "@heroui/react";
import { useState, useEffect } from "react";
import { type Selection } from "@heroui/react";
import Select from "@/components/atom/select";
import { useCurrencies } from "../context/currencies";
import { LOCAL_CURR } from "@/global";
import { useTranslations } from "next-intl";

type TempCurrency = {
  code: string;
};

export default function CurrencySelect({
  onSelectionChange,
  value,
  ...props
}: Omit<SelectProps, "children"> & { value?: string }) {
  const { currencies, load: loadCurrencies, loading: currenciesLoading } = useCurrencies();
  const [selectedKeys, setSelected] = useState(new Set<string>([]));

  const handleSelectionChange = (selectedCurrencies: Selection) => {
    if (!!selectedCurrencies && selectedCurrencies instanceof Set) {
      setSelected(selectedCurrencies as Set<string>);
    }
    if (onSelectionChange) onSelectionChange(selectedCurrencies);
  };
  const t = useTranslations("transfer");

  useEffect(() => {
    loadCurrencies();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (currencies && selectedKeys.size == 0) {
      var selection = new Set<string>();
      var mnt = currencies.find((curr) => curr.code == LOCAL_CURR);
      if (value) selection.add(value);
      else if (mnt) selection.add(mnt.code);
      handleSelectionChange(selection);
    }
  }, [currencies])

  useEffect(() => {
    var selection = new Set<string>();
    if (typeof value === "string" && !selectedKeys.has(value as string)) {
      selection.add(value as string);
      setSelected(selection as Set<string>);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <Select
      items={currencies ?? ([] as TempCurrency[])}
      label={t("ticket.currency")}
      isLoading={!currencies}
      selectedKeys={selectedKeys}
      onSelectionChange={handleSelectionChange}
      {...props}
    >
      {
        // @ts-ignore
        (curr: TempCurrency) => (
          <SelectItem key={curr.code} textValue={curr.code}>
            {curr.code}
          </SelectItem>
        )
      }
    </Select>
  );
}
