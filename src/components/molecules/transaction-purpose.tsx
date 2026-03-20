"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Selection, SelectItem, SelectProps } from "@heroui/react";
import Select from "@/components/atom/select";
import { LuArrowDown } from "react-icons/lu";
import { fetchPurposeCode } from "@/actions/transfer/swift";
import { processResponse } from "@/lib/utils/client";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/tailwindUtils";

type PurposeItem = {
  id: number;
  name: string;
  details?: Record<string, string>;
};

type PurposeItemCode = {
  id: number;
  name: string;
  uniqueKey: string;
};

type Props = {
  purposes: {
    id: number;
    name: string;
    details?: Record<string, string>;
  }[];
  onChange?: (
    generalPurpose?: PurposeItem,
    subPurpose?: PurposeItemCode,
  ) => void;
  classNamesGeneral?: SelectProps["classNames"];
  classNamesSub?: SelectProps["classNames"];
  classNameWrapper?: string;
  layout?: "row" | "col";
  errorGeneral?: string;
  errorSub?: string;
  loading: boolean;
  isDisabled?: boolean;
};

export default function PurposeSelectGroup({
  purposes,
  onChange,
  errorGeneral,
  errorSub,
  classNamesGeneral,
  classNamesSub,
  classNameWrapper,
  layout = "col",
  loading,
  ...props
}: Props) {
  const [purposeSelected, setPurposeSelected] = useState<
    PurposeItem | undefined
  >();
  const [purposeCodes, setPurposeCodes] = useState<PurposeItemCode[]>([]);
  const [purposeCodeSelected, setPurposeCodeSelected] = useState<
    PurposeItemCode | undefined
  >();
  const t = useTranslations("transfer");
  const handlePurposeChange = useCallback(
    (keys: Selection) => {
      if (!(keys instanceof Set)) return;
      const value = Array.from(keys)[0];
      if (!value) return;

      const found = purposes?.find((p) => String(p.id) === value);
      if (!found) return;

      setPurposeSelected(found);
      setPurposeCodeSelected(undefined);
      onChange?.(found, undefined);
    },
    [purposes, onChange],
  );
  const handlePurposeCodeChange = useCallback(
    (keys: Selection) => {
      if (!(keys instanceof Set)) return;
      const value = Array.from(keys)[0];
      if (!value) return;
      const found = purposeCodes.find((p) => String(p.uniqueKey) === value);
      if (!found) return;

      setPurposeCodeSelected(found);
      onChange?.(purposeSelected, found);
    },
    [purposeCodes, purposeSelected, onChange],
  );

  useEffect(() => {
    if (!purposeSelected) {
      setPurposeCodes([]);
      return;
    }

    if (purposeSelected.details) {
      const list = Object.entries(purposeSelected.details).map(
        ([code, name]) => ({
          id: Number(code),
          name,
          uniqueKey: code,
        }),
      );

      setPurposeCodes(list);
      return;
    }

    fetchPurposeCode(purposeSelected.id).then((resp: any) => {
      const data = processResponse(resp);

      const list = (data.purpose_list || []).map(
        (item: { id: number; name: string }) => ({
          ...item,
          uniqueKey: String(item.id),
        }),
      );

      setPurposeCodes(list);
    });
  }, [purposeSelected]);

  return (
    <div
      className={cn(
        layout === "col"
          ? "flex flex-col gap-3"
          : "grid grid-cols-2 gap-3 items-start",
        classNameWrapper,
      )}
    >
      <Select
        isRequired
        name="generalPurpose"
        aria-label="select general purpose"
        label={t("general-purpose")}
        selectedKeys={
          purposeSelected ? new Set([String(purposeSelected.id)]) : new Set()
        }
        onSelectionChange={handlePurposeChange}
        isInvalid={!!errorGeneral}
        errorMessage={errorGeneral}
        classNames={{
          ...classNamesGeneral,
          trigger: cn(classNamesGeneral?.trigger, "px-md"),
        }}
        isLoading={loading}
        {...props}
      >
        {purposes?.map((item) => (
          <SelectItem key={String(item.id)}>
            {sentenceCase(item.name)}
          </SelectItem>
        ))}
      </Select>
      <Select
        size="md"
        isRequired
        name="subPurpose"
        label={t("sub-purpose")}
        aria-label="select sub purpose"
        selectedKeys={
          purposeCodeSelected
            ? new Set([String(purposeCodeSelected.uniqueKey)])
            : new Set()
        }
        onSelectionChange={handlePurposeCodeChange}
        isLoading={!purposeCodes}
        selectorIcon={<LuArrowDown size="1rem" />}
        isInvalid={!!errorSub}
        errorMessage={errorSub}
        classNames={{
          ...classNamesSub,
          trigger: cn(classNamesSub?.trigger, "px-md"),
        }}
        isDisabled={!purposeSelected}
      >
        {purposeCodes.map((item) => (
          <SelectItem
            key={item.uniqueKey}
            classNames={{ title: "whitespace-normal pl-sm -indent-sm" }}
          >
            {sentenceCase(item.name)}
          </SelectItem>
        ))}
      </Select>
    </div>
  );
}
const sentenceCase = (text: string) => {
  const lower = text.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
};
