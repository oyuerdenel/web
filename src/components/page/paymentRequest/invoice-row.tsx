import MoneySpan from "@/components/atom/money-span";
import { TableCell, TableRow } from "@/components/ui/table";
import Image from "next/image";

export default function InvoiceRow({ demandant, amount, purpose, date, timeLeft, status }: {
    demandant: string;  
    amount: number;
    purpose: string;
    date: string;
    timeLeft: string;
    status: string;


}) {
    return <TableRow key="1" className=" group">

        <TableCell>{demandant}</TableCell>
        <TableCell><MoneySpan>{amount}</MoneySpan></TableCell>
        <TableCell>{purpose}</TableCell>
        <TableCell>{date}</TableCell>
        <TableCell>{timeLeft}</TableCell>
        <TableCell className="text-content6">{status}</TableCell>
        <TableCell ></TableCell>
        
    </TableRow>;
}