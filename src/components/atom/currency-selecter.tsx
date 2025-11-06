"use client";
import React, { useState, useEffect } from "react";
import { Select, SelectItem, type SelectProps, type Selection } from "@heroui/react";
import { useTranslations } from "next-intl";
import CurrencyFlag from "./curr-flag";

type CurrencyItem = {
  code: string;
};

export default function CurrencySelecter({
  onSelectionChange,
  value,
  currencies,
  ...props
}: Omit<SelectProps, "children"> & {
  value?: string;
  currencies: CurrencyItem[];
}) {
  const [selectedKeys, setSelected] = useState(new Set<string>([]));
  const t = useTranslations("transfer");

  const handleSelectionChange = (selectedCurrencies: Selection) => {
    if (selectedCurrencies instanceof Set) {
      setSelected(selectedCurrencies as Set<string>);
    }
    onSelectionChange?.(selectedCurrencies);
  };

  useEffect(() => {
    if (typeof value === "string" && !selectedKeys.has(value)) {
      setSelected(new Set([value]));
    }
  }, [value, selectedKeys]);
  return (
    <Select
      label={t("ticket.currency")}
      isLoading={!currencies?.length}
      selectedKeys={selectedKeys}
      onSelectionChange={handleSelectionChange}
      renderValue={(items) => {
        const selectedKey = items[0]?.key as string;
        return (
          <div className="flex items-center gap-2">
            <CurrencyFlag currCode={selectedKey} />
            <span>{selectedKey}</span>
          </div>
        );
      }}
      {...props}
    >
      {currencies.map((curr) => (
        <SelectItem key={curr.code} textValue={curr.code} selectedIcon={<></>}>
          <div className="flex items-center gap-2">
            <CurrencyFlag currCode={curr.code} />
            <span>{curr.code}</span>
          </div>
        </SelectItem>
      ))}
    </Select>
  );
}
