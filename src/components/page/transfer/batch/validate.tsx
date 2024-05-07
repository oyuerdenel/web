"use client";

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
        <TableRow>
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
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((row, index) => (
          <TableRow key={`row_${index}`}>
            <TableCell>{row.type}</TableCell>
            <TableCell>{row.senderAccount}</TableCell>
            <TableCell>{row.senderCurrency}</TableCell>
            <TableCell>{row.recieverBank}</TableCell>
            <TableCell>{row.recieverAccount}</TableCell>
            <TableCell>{row.recieverName}</TableCell>
            <TableCell>{row.recieverCurrency}</TableCell>
            <TableCell>{row.description}</TableCell>
            <TableCell>{row.importantAmount}</TableCell>
            <TableCell>{row.amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
