import { Button, Skeleton } from "@nextui-org/react";
import {
  Table,
  TableBody,
  TableRow,
  TableCell,
  TableHead,
  TableHeader,
  TableFooter,
} from "@/components/ui/table";
import React from "react";

export default function PaymentsSkeleton({ rows = 5 }: { rows: number }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="pr-0 p-0">
            <Skeleton className="w-4 h-4" />
          </TableHead>
          <TableHead colSpan={2}>Нэр</TableHead>
          <TableHead>Хэрэглэгчийн нэр</TableHead>
          <TableHead>Огноо</TableHead>
          <TableHead className="text-right">Төлбөр</TableHead>
          <TableHead className="text-right">Алданги</TableHead>
          <TableHead className="text-right">Нэхэмжилсэн</TableHead>
          <TableHead className="text-right">Нийт төлөх</TableHead>
        </TableRow>
      </TableHeader>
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
            Төлөх:
          </TableCell>
          <TableCell className="text-right">
            <Skeleton className="ml-auto w-8 h-4" />
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell colSpan={8}></TableCell>
          <TableCell className="text-right">
            <Button color="primary" isDisabled>
              Төлөх
            </Button>
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
