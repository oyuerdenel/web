"use client"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Row } from "@/types/excel";

export default function ValidateBatchTransfer({ data }: { data: Row[] }) {
  return (
    <Table>
      <TableHeader>
        <TableHead>Гүйлгээний төрөл</TableHead>
        <TableHead>Шилжүүлэх данс</TableHead>
        <TableHead>Шилжүүлэх дансны валют</TableHead>
        <TableHead>Хүлээн авах банк/салбар</TableHead>
        <TableHead>Хүлээн авах данс</TableHead>
        <TableHead>Хүлээн авагчийн нэр</TableHead>
        <TableHead>Хүлээн авах дансны валют</TableHead>
        <TableHead>Гүйлгээний утга</TableHead>
        <TableHead>Чухал дүн</TableHead>
        <TableHead>Гүйлгээний дүн</TableHead>
      </TableHeader>
      <TableBody>
        {data.map((row) => (
          <TableRow>
            <TableCell>{row.transferType}</TableCell>
            <TableCell>{row.fromAcct}</TableCell>
            <TableCell>{row.currency}</TableCell>
            <TableCell>{row.toBank}</TableCell>
            <TableCell>{row.toAcctNo}</TableCell>
            <TableCell>{row.toAcctName}</TableCell>
            <TableCell>{row.toCurrency}</TableCell>
            <TableCell>{row.description}</TableCell>
            <TableCell>{row.currencyChoice}</TableCell>
            <TableCell>{row.amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
