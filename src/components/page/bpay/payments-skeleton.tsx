import { Button, Skeleton } from "@nextui-org/react";
import {
  Table,
  TableBody,
  TableRow,
  TableCell,
  TableFooter,
} from "@/components/ui/table";
import React from "react";
import { useTranslations } from "next-intl";
import PaymentsHeader from "./payments-header";

export default function PaymentsSkeleton({ rows = 5 }: { rows: number }) {
  const t = useTranslations("bpay");
  return (
    <Table>
      <PaymentsHeader>
        <Skeleton className="w-4 h-4" />
      </PaymentsHeader>
      <TableBody>
        {Array.from(Array(rows).keys()).map((i) => {
          if (i % 2 == 0) {
            return (
              <TableRow key={`payment_s_${i}`} className="w-fit">
                <TableCell className="pr-0 p-0">
                  <Skeleton className="w-4 h-4" />
                </TableCell>
                <TableCell colSpan={2}>
                  <Skeleton className="w-25 h-4" />
                </TableCell>
              </TableRow>
            );
          } else {
            return (
              <TableRow key={`payment_s_${i}`} className="w-fit">
                <TableCell className="pr-0 p-0">
                  <Skeleton className="w-4 h-4" />
                </TableCell>
                <TableCell className="w-3">└─</TableCell>
                <TableCell>
                  <Skeleton className="w-28 h-4" />
                </TableCell>
                <TableCell>
                  <Skeleton className="w-20 h-4" />
                </TableCell>
                <TableCell>
                  <Skeleton className=" my-auto w-10 h-4 inline-block" /> /{" "}
                  <Skeleton className=" my-auto w-5 h-4 inline-block" />
                </TableCell>
                <TableCell className="text-right">
                  <Skeleton className="ml-auto w-16 h-4" />
                </TableCell>
                <TableCell className="text-right">
                  <Skeleton className="ml-auto w-16 h-4" />
                </TableCell>
                <TableCell className="text-right">
                  <Skeleton className="ml-auto w-16 h-4" />
                </TableCell>
                <TableCell className="text-right">
                  <Skeleton className="ml-auto w-16 h-4" />
                </TableCell>
              </TableRow>
            );
          }
        })}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={8} className="text-right">
            {t("total-pay")}:
          </TableCell>
          <TableCell className="text-right">
            <Skeleton className="ml-auto w-8 h-4" />
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell colSpan={8}></TableCell>
          <TableCell className="text-right">
            <Button color="primary" isDisabled>
              {t("pay")}
            </Button>
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
