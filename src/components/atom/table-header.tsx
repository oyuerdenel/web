import { cn } from "@/lib/tailwindUtils";
import { TableHead } from "../ui/table";

interface HeadProps
  extends React.ThHTMLAttributes<HTMLTableCellElement> {
  w_auto?: boolean;
  textAlign?: "start" | "center" | "end";
}
export default function Head({
  className,
  children,
  w_auto = true,
  textAlign = "start",
  ...props
} : HeadProps) {
  return (
    <TableHead
      className={cn(
        "overflow-x-auto items-center font-semibold align-bottom",
        w_auto && "w-auto",
        {
          "text-start": textAlign === "start",
          "text-center": textAlign === "center",
          "text-end": textAlign === "end",
        },
        className
      )}
      {...props}
    >
      {children}
    </TableHead>
  );
}