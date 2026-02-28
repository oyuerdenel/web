"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Selection, SelectItem, SelectProps, SelectProps } from "@heroui/react";
import Select from "@/components/atom/select";
import { LuArrowDown } from "react-icons/lu";
import { fetchPurposeCode } from "@/actions/transfer/swift";
import { processResponse } from "@/lib/utils/client";
import { useTranslations } from "next-intl";
import { useSwiftData } from "../context/swift-data";
import { cn } from "@/lib/tailwindUtils";

type PurposeItem = {
  id: number;
  name: string;
};

type PurposeItemCode = {
  id: number;
  name: string;
};

type Props = {
  onChange?: (generalPurpose?: string, subPurpose?: string) => void;
  classNamesGeneral?: SelectProps["classNames"];
  classNamesSub?: SelectProps["classNames"];
  classNameWrapper?: string;
  layout?: "row" | "col";
  errorGeneral?: string;
  errorSub?: string;
  placeHolderGeneral?: string;
  placeHolderSub?: string;
};

export default function PurposeSelectGroup({
  onChange,
  errorGeneral,
  errorSub,
  placeHolderGeneral,
  placeHolderSub,
  classNamesGeneral,
  classNamesSub,
  classNameWrapper,
  layout = "col"
}: Props) {
  const { purposes, load: loadSwiftData, loading: loadingSwiftData } = useSwiftData();
  const [purposeSelected, setPurposeSelected] = useState<PurposeItem | undefined>();
  const [purposeCodes, setPurposeCodes] = useState<PurposeItemCode[]>([]);
  const [purposeCodeSelected, setPurposeCodeSelected] = useState<PurposeItemCode | undefined>();
  const t = useTranslations("transfer");
  useEffect(() => {
    loadSwiftData();
  }, []);
  console.log("errorGeneral:", errorGeneral, "errorSub:", errorSub);
  const handlePurposeChange = useCallback(
    (keys: Selection) => {
      if (!(keys instanceof Set)) return;
      const value = Array.from(keys)[0];
      if (!value) return;

      const found = purposes?.find((p) => String(p.id) === value);
      if (!found) return;

      setPurposeSelected(found);
      setPurposeCodeSelected(undefined);
      onChange?.(String(found.id), undefined);
    },
    [purposes, onChange]
  );
  const handlePurposeCodeChange = useCallback(
    (keys: Selection) => {
      if (!(keys instanceof Set)) return;
      const value = Array.from(keys)[0];
      if (!value) return;

      const found = purposeCodes.find((p) => String(p.id) === value);
      if (!found) return;

      setPurposeCodeSelected(found);
      onChange?.(String(purposeSelected?.id), String(found.id));
    },
    [purposeCodes, purposeSelected, onChange]
  );

  useEffect(() => {
    if (!purposeSelected) return;

    fetchPurposeCode(purposeSelected.id).then((resp: any) => {
      const data = processResponse(resp);
      setPurposeCodes(data.purpose_list || []);
    });
  }, [purposeSelected]);

  return (
    <div
      className={cn(
        layout === "col"
          ? "flex flex-col gap-3"
          : "grid grid-cols-2 gap-3 items-start",
        classNameWrapper
      )}
    >
      <Select
        isRequired
        name="generalPurpose"
        aria-label="select general purpose"
        placeholder={placeHolderGeneral || t("choose")}
        selectedKeys={
          purposeSelected
            ? new Set([String(purposeSelected.id)])
            : new Set()
        }
        onSelectionChange={handlePurposeChange}
        isLoading={loadingSwiftData}
        isInvalid={!!errorGeneral}
        errorMessage={errorGeneral}
        classNames={classNamesGeneral}
      >
        {purposes?.map((item) => (
          <SelectItem key={String(item.id)}>
            {item.name}
          </SelectItem>
        ))}
      </Select>
      <Select
        size="md"
        isRequired
        name="subPurpose"
        placeholder={placeHolderSub || t("choose")}
        aria-label="select sub purpose"
        selectedKeys={
          purposeCodeSelected
            ? new Set([String(purposeCodeSelected.id)])
            : new Set()
        }
        onSelectionChange={handlePurposeCodeChange}
        isLoading={!purposeCodes}
        selectorIcon={<LuArrowDown size="1rem" />}
        isInvalid={!!errorSub}
        errorMessage={errorSub}
        classNames={classNamesSub}
      >
        {purposeCodes.map((item) => (
          <SelectItem key={String(item.id)}>
            {item.name}
          </SelectItem>
        ))}
      </Select>
    </div>
  );
}
