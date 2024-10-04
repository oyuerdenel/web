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
}: {
  children?: number;
  currency?: string;
  className?: string;
  decimal?: "display" | "optional" | "hide" | string;
  showPositiveSign?: boolean;
}) {
  var value = "-" as string | ReactNode;
  if (children || children === 0 || children === -0) {
    const format = useFormatter();
    const formattedNumber = format.number(children == -0 ? 0 : children, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const [integerPart, decimalPart] = formattedNumber.split(".");
    value = (
      <>
        {`${showPositiveSign && children > 0 ? "+" : ""}${integerPart}`}
        {(decimal == "display" ||
          (decimal == "optional" && Number(decimalPart) > 0)) && (
          <span className="text-[0.875em] opacity-60">
            .{decimalPart ? decimalPart : "00"}
          </span>
        )}
      </>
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
