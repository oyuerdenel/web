"use client";
import React, { useCallback } from "react";
import { SelectItem, SelectProps } from "@heroui/react";
import { useState, useEffect } from "react";
import { type Selection } from "@heroui/react";
import Select from "@/components/atom/select";
import { LOCAL_CURR } from "@/global";
import CurrencyFlag from "./curr-flag";

type CurrencyItem = {
  code: string;
};

export default function CurrencyBaseSelect({
  currencies,
  onSelectionChange,
  value,
  showFlag,
  ...props
}: Omit<SelectProps, "children"> & {
  currencies: CurrencyItem[];
  value?: string;
  showFlag?: boolean;
}) {
  const [selectedKeys, setSelected] = useState(new Set<string>([]));

  const handleSelectionChange = useCallback(
    (selectedCurrencies: Selection) => {
      if (selectedCurrencies instanceof Set && selectedCurrencies.size === 0) {
        const mnt = currencies?.find((c) => c.code === LOCAL_CURR);
        if (mnt) {
          const defaultCurrency = new Set([mnt.code]);
          setSelected(defaultCurrency);
          onSelectionChange?.(defaultCurrency);
        }
        return;
      }
      if (selectedCurrencies instanceof Set) {
        setSelected(selectedCurrencies as Set<string>);
      }
      if (onSelectionChange) onSelectionChange(selectedCurrencies);
    },
    [onSelectionChange, currencies]
  );

  useEffect(() => {
    if (!currencies || selectedKeys.size > 0) return;
    var mnt = currencies.find((curr) => curr.code == LOCAL_CURR);
    if (mnt) {
      setSelected(new Set([mnt.code]));
    }
    //setSelected-ийг dependency-дээ оруулж өөрчлөгдөх бүрт шалгах нь зөв биш.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currencies]);

  useEffect(() => {
    if (typeof value === "string" && !selectedKeys.has(value)) {
      setSelected(new Set([value]));
    }
    //selectedKeys-ийг dependency-дээ оруулж өөрчлөгдөх бүрт шалгах нь зөв биш.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const renderItem = (code: string) => (
    <div className="flex items-center gap-2">
      {showFlag && <CurrencyFlag currCode={code} />}
      <span>{code}</span>
    </div>
  );

  return (
    <Select
      items={currencies ?? ([] as CurrencyItem[])}
      selectedKeys={selectedKeys}
      onSelectionChange={handleSelectionChange}
      renderValue={(items) => {
        const selectedKey = items[0]?.key as string;
        return renderItem(selectedKey);
      }}
      {...props}
    >
      {
        // @ts-ignore
        (curr: CurrencyItem) => (
          <SelectItem key={curr.code} textValue={curr.code}>
            {renderItem(curr.code)}
          </SelectItem>
        )
      }
    </Select>
  );
}
