import { useCallback, useEffect, useState } from "react";

import { toNumber } from "@/lib/utils";
import { useFormatter } from "next-intl";
import Input, { InputProps } from "./input";

export default function NumberInput({
  onValueChange,
  value,
  format,
  ...props
}: Omit<InputProps, "value" | "onValueChange"> & {
  onValueChange: (value: number | undefined) => void;
  format?: (value: number | undefined) => string;
  value: number | undefined;
}) {
  const f = useFormatter();
  if (format == undefined) {
    format = (v: number | undefined) => {
      if (v == undefined) return "";

      return f.number(v, {
        maximumFractionDigits: 2,
      });
    };
  }

  useEffect(() => {
    setInternalValue(value == undefined ? "" : format(value));
    // @ts-ignore react-hooks/exhaustive-deps
  }, [value]);

  const [internalValue, setInternalValue] = useState(format(value));

  const handleValueChange = useCallback(
    (v: string) => {
      const numberV = v == "" ? undefined : toNumber(v);
      setInternalValue(
        numberV == undefined
          ? ""
          : format(numberV) +
              (v.endsWith(".") ? "." : "") +
              (v.endsWith(".0") ? ".0" : ""),
      );
      onValueChange(numberV);
    },
    [value, format, onValueChange],
  );
  return (
    <Input {...props} value={internalValue} onValueChange={handleValueChange} />
  );
}
