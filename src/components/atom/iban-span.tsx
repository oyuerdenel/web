import { ReactNode } from "react";
import { formatIban } from "@/lib/utils";

export default function IbanSpan({
  children,
  className,
  lastPartClassName = "font-semibold",
}: {
  children?: string | null;
  className?: string;
  lastPartClassName?: string;
}) {
  const formatted = formatIban(children ?? undefined);

  const parts =
    typeof formatted === "string"
      ? formatted?.split(" ").filter(Boolean)
      : [];

  if (!parts.length) {
    return <span className={className}>-</span>;
  }

  return (
    <span className={`whitespace-nowrap ${className ?? ""}`}>
      {parts.map((part, index) => {
        const isLast = index === parts.length - 1;
        return (
          <span
            key={`${part}-${index}`}
            className={isLast ? lastPartClassName : undefined}
          >
            {index > 0 ? " " : ""}
            {part}
          </span>
        );
      })}
    </span>
  );
}