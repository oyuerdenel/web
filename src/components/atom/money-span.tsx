"use client";

import { useFormatter } from "next-intl";
import WithSensitivity from "./with-sensitivity";
import { ReactNode } from "react";

export default function MoneySpan({
  children,
  currency = "",
  className,
  decimal = "display",
  showPositiveSign = false,
  decimalSameStyle = false,
}: {
  children?: number;
  currency?: string;
  className?: string;
  decimal?: "display" | "optional" | "hide" | string;
  showPositiveSign?: boolean;
  decimalSameStyle?: boolean;
}) {
  var value = "-" as string | ReactNode;
  const format = useFormatter();
  if (children || children === 0 || children === -0) {
    const formattedNumber = format.number(children == -0 ? 0 : children, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const [rawIntegerPart, decimalPart] = formattedNumber.split(".");
    const integerPart = rawIntegerPart || "0";
    value = (
      <span className={`whitespace-nowrap ${className}`}>
        {`${showPositiveSign && children > 0 ? "+" : ""}${integerPart}`}
        {(decimal == "display" ||
          (decimal == "optional" && Number(decimalPart) > 0)) && (
          <span className={decimalSameStyle?"":"text-[0.875em] opacity-60"}>
            .{decimalPart ? decimalPart : "00"}
          </span>
        )}
      </span>
    );
  }
  return (
    <span className={`whitespace-nowrap ${className}`}>
      {value}
      {currency ? " " + currency : ""}
    </span>
  );
}

export function SensitivityMoneySpan(props: any) {
  const _Span = WithSensitivity((props: any) => <MoneySpan {...props} />);

  return <_Span {...props} />;
}
