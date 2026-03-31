import MoneySpan from "@/components/atom/money-span";
import { TableCell, TableRow } from "@/components/ui/table";
import Image from "next/image";

type Props = {
    demandant: string;
    amount: number;
    purpose: string;
    date: string;
    timeLeft: string;
    status: string | React.ReactNode;
    bank:string;
    account: string;
    onClick?: () => void;  
};

export default function InvoiceRow({
    demandant,
    amount,
    purpose,
    date,
    timeLeft,
    status,
    bank,
    account,
    onClick
}: Props) {

    return (
        <TableRow
            onClick={onClick}
            className="group cursor-pointer hover:bg-gray-50"
        >
            <TableCell>{demandant}</TableCell>
            <TableCell>{bank}</TableCell>
            <TableCell>{account}</TableCell>
            <TableCell><MoneySpan>{amount}</MoneySpan></TableCell>
            <TableCell>{purpose}</TableCell>
            <TableCell>{date}</TableCell>
            <TableCell>{timeLeft}</TableCell>
            <TableCell className="text-content6">{status}</TableCell>
            <TableCell></TableCell>
        </TableRow>
    );
}