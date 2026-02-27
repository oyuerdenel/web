import { cn } from "@/lib/tailwindUtils";
import { TableCell } from "../ui/table";


export default function Cell({
  children,
  className,
  w_auto = true,
  bold = false,
  cellAlign = "start",
  ...props
}: CellProps) {
  return (
    <TableCell
      className={cn(
        className,
        w_auto && "w-auto",
        {
            "text-start": cellAlign === "start",
            "text-center": cellAlign === "center",
            "text-end": cellAlign === "end",
        },
        bold ? "font-semibold" : "font-medium"
      )}
      {...props}
    >
      {children}
    </TableCell>
  );
}
interface CellProps
  extends React.TdHTMLAttributes<HTMLTableCellElement> {
  w_auto?: boolean;
  bold?: boolean;
  cellAlign?: "start" | "center" | "end";
}

