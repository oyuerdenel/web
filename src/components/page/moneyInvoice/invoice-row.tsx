import MoneySpan from "@/components/atom/money-span";
import { TableCell, TableRow } from "@/components/ui/table";
import { ChevronDown, ChevronUp } from "lucide-react";

type Props = {
    name: string;
    amount: number;
    // purpose: string;
    date: string;
    timeLeft: string;
    status: string | React.ReactNode;
    bank: string;
    account: string;
    invoiceAcc: string;
    desc:string;
    isOpen?: boolean;
    onClick?: () => void;
    type?: 'received' | 'sent';
};

export default function InvoiceRow({
    name,
    amount,
    // purpose,
    date,
    timeLeft,
    status,
    bank,
    account,
    invoiceAcc,
    desc,
    isOpen,
    onClick,
    type = 'received'
}: Props) {
    return (
      
        <TableRow
            onClick={onClick}
            className="group cursor-pointer hover:bg-gray-50"
        >

            {/* {type ? (
                <>
                    <TableCell>{account}</TableCell>
                    <TableCell>{name}</TableCell>
                    <TableCell>{bank}</TableCell>
                    <TableCell>{invoiceAcc}</TableCell>

                </>
            ) : (
                <>
                    <TableCell>{invoiceAcc}</TableCell>
                    <TableCell>{name}</TableCell>
                    <TableCell>{bank}</TableCell>
                    <TableCell>{account}</TableCell>
                </>

            )} */}
            <TableCell>{account}</TableCell>
            <TableCell>{name}</TableCell>
            <TableCell>{bank}</TableCell>
            <TableCell>{invoiceAcc}</TableCell>
            <TableCell><MoneySpan>{amount}</MoneySpan></TableCell>
            {/* <TableCell>{purpose}</TableCell> */}
            <TableCell>{date}</TableCell>
            <TableCell>{timeLeft}</TableCell>
            <TableCell>{desc}</TableCell>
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