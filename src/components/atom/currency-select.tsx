"use client";
import React, { useCallback, useMemo } from "react";
import { Select, SelectItem, SelectProps } from "@heroui/react";
import { useState, useEffect } from "react";
import { type Selection } from "@heroui/react";
import { LOCAL_CURR } from "@/global";
import CurrencyFlag from "./curr-flag";

type CurrencyItem = {
  code: string;
};

export default function CurrencySelect({
  currencies,
  onSelectionChange,
  value,
  showFlag,
  triggerFlash,
  ...props
}: Omit<SelectProps, "children"> & {
  currencies: CurrencyItem[];
  value?: string;
  showFlag?: boolean;
  triggerFlash?: number;
}) {
  const mnt = useMemo(
    () => currencies?.find((c) => c.code === LOCAL_CURR),
    [currencies]
  );
  const [selectedKeys, setSelected] = useState(new Set<string>([]));

  const handleSelectionChange = useCallback(
    (selectedCurrencies: Selection) => {
      if (selectedCurrencies instanceof Set && selectedCurrencies.size === 0) {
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
    [onSelectionChange,mnt]
  );

  useEffect(() => {
    if (!currencies || selectedKeys.size > 0) return;
    if (mnt) {
      setSelected(new Set([mnt.code]));
    }
    //selectedKeys-ийг dependency-дээ оруулж өөрчлөгдөх бүрт шалгах нь зөв биш.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currencies,mnt]);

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
      selectedKeys={selectedKeys}
      onSelectionChange={handleSelectionChange}
      classNames={{
        trigger:`data-[focus-visible=true]:ring-0`
      }}
      renderValue={(items) => {
        const selectedKey = items[0]?.key as string;
        return renderItem(selectedKey);
      }}
      {...props}
    >
      {
        currencies.map((curr)=>
          <SelectItem key={curr.code} textValue={curr.code}>
            {renderItem(curr.code)}
          </SelectItem>
        )
      }
    </Select>
  );
}
