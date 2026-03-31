import MoneySpan from "@/components/atom/money-span";
import { TableCell, TableRow } from "@/components/ui/table";
import { ChevronDown, ChevronUp } from "lucide-react";
import Image from "next/image";

type Props = {
    name: string;
    amount: number;
    purpose: string;
    date: string;
    timeLeft: string;
    status: string | React.ReactNode;
    bank: string;
    account: string;
    isOpen?: boolean;
    onClick?: () => void;
};

export default function InvoiceRow({
    name,
    amount,
    purpose,
    date,
    timeLeft,
    status,
    bank,
    account,
    isOpen,
    onClick
}: Props) {

    return (
        <TableRow
            onClick={onClick}
            className="group cursor-pointer hover:bg-gray-50"
        >
            <TableCell>{name}</TableCell>
            <TableCell>{bank}</TableCell>
            <TableCell>{account}</TableCell>
            <TableCell><MoneySpan>{amount}</MoneySpan></TableCell>
            <TableCell>{purpose}</TableCell>
            <TableCell>{date}</TableCell>
            <TableCell>{timeLeft}</TableCell>
            <TableCell className="text-content6">{status}</TableCell>
            <TableCell className="text-right">
                {isOpen ? (
                    <ChevronUp className="w-4 h-4" />
                ) : (
                    <ChevronDown className="w-4 h-4" />
                )}
            </TableCell>
        </TableRow>
    );
}