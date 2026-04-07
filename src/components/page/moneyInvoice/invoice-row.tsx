import MoneySpan from "@/components/atom/money-span";
import AccountData from "@/components/molecules/account-data";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatIban } from "@/lib/utils";
import { ChevronDown, ChevronUp } from "lucide-react";

type Props = {
    name: string;
    amount: number;
    accountName: string | undefined;
    // purpose: string;
    date: string;
    timeLeft: string;
    status: string | React.ReactNode;
    bank: string;
    logo?: string;
    account: string;
    invoiceAcc: string;
    desc: string;
    isOpen?: boolean;
    onClick?: () => void;
    type?: 'received' | 'sent';
};

export default function InvoiceRow({
    name,
    amount,
    accountName,
    // purpose,
    date,
    timeLeft,
    status,
    bank,
    logo,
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
             <TableCell>
                <AccountData
                    name={accountName}
                    disableActions
                >
                    {account}
                </AccountData>
            </TableCell>

            <TableCell>
                <AccountData
                    name={name}
                    icon={logo}
                    bank={bank}
                    disableActions
                >
                    {invoiceAcc}
                </AccountData>
            </TableCell>
            <TableCell><MoneySpan>{amount}</MoneySpan></TableCell>
            {/* <TableCell>{purpose}</TableCell> */}
            <TableCell>{date}</TableCell>
            <TableCell>{timeLeft}</TableCell>
            <TableCell>{desc}</TableCell>
            <TableCell className="text-content6">{status}</TableCell>
            <TableCell className="text-right">
                {type === "received" && (
                    isOpen ? (
                        <ChevronUp className="w-4 h-4" />
                    ) : (
                        <ChevronDown className="w-4 h-4" />
                    )
                )}
            </TableCell>

        </TableRow>

    );
}