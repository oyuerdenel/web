import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Skeleton } from "@heroui/react";
import clsx from "clsx";
import HistoryHeader, { TableWidth } from "./history-header";
import { useTranslations } from "next-intl";
export default function HistorySkeleton({
  className,
}: {
  className?: string;
}) {
  const t = useTranslations("transfer")
  return (
    <div className="inline-block p-md bg-background rounded-lg">
        <div className="font-semibold text-lg pb-md ">
            {t("ticket.ticket-history")}
        </div>
        <div className="border rounded border-content2">
            <HistoryHeader className={clsx("min-w-[67rem]", className)}>
                <TableBody>
                    <TableRow>
                    <TableCell className={`${TableWidth.date} w-28 `}>
                        <Skeleton className="h-3 rounded my-1.5 w-10/12 before:border-t-0" />
                    </TableCell>
                    </TableRow>
                    {Array.from({ length: 5 }, (v: number, i: number) => (
                    <SkeletonRow key={i} index={i} />
                    ))}
                    <TableRow>
                    <TableCell className={`${TableWidth.date} w-28`}>
                        <Skeleton className="h-3 rounded my-1.5 w-10/12 before:border-t-0" />
                    </TableCell>
                    </TableRow>
                    {Array.from({ length: 2 }, (v: number, i: number) => (
                    <SkeletonRow key={i} index={i} />
                    ))}
                </TableBody>
            </HistoryHeader>
        </div>
    </div>
  );
}

function SkeletonRow({ index }: { index: number }) {
  return (
    <TableRow>
      <TableCell className={`${TableWidth.date} flex justify-end w-20`}>
        <Skeleton className="h-3 rounded w-2/3 before:border-t-0 self-end" />
      </TableCell>
      <TableCell className={`${TableWidth.deal_code} w-24`}>
        <Skeleton className="h-3 rounded before:border-t-0 w-16" />
      </TableCell>
      <TableCell className={`${TableWidth.buy} w-24`}>
        <Skeleton className="h-3 rounded before:border-t-0 w-16" />
      </TableCell>
      <TableCell className={`${TableWidth.sell}`}>
        <Skeleton className="h-3 rounded before:border-t-0 w-full" />
      </TableCell>
      <TableCell className={`${TableWidth.buy_acc}`}>
        <Skeleton className="h-3 rounded before:border-t-0 w-full" />
      </TableCell>
      <TableCell className={`${TableWidth.sell_acc}`}>
        <Skeleton className="h-3 rounded before:border-t-0 w-full" />
      </TableCell>
      <TableCell className={`${TableWidth.status} w-28`}>
        <Skeleton className="h-3 rounded w-2/3 ml-auto before:border-t-0" />
      </TableCell>
      <TableCell className={`${TableWidth.description} w-28`}>
        <Skeleton className="h-3 rounded w-2/3 ml-auto before:border-t-0" />
      </TableCell>
    </TableRow>
  );
}
