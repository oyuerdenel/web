import MoneySpan from "@/components/atom/money-span";
import AccountData from "@/components/molecules/account-data";
import { TableCell, TableRow } from "@/components/ui/table";
import { InvoiceDirection, InvoiceType } from "@/lib/data/types";
import { ChevronDown, ChevronUp } from "lucide-react";
import { IoArrowForwardOutline } from "react-icons/io5";
import { IoArrowBackOutline } from "react-icons/io5";

type Props = {
    name: string;
    amount: number;
    accountName?: string;
    date: string;
    timeLeft: React.ReactNode;
    status?: string | React.ReactNode;
    bank: string;
    logo?: string;
    account: string;
    invoiceAcc: string;
    desc: string;
    invoiceType: string;
    isOpen?: boolean;
    onClick?: () => void;
    type: string;
};

export default function InvoiceRow({
    name,
    amount,
    accountName,
    date,
    timeLeft,
    status,
    bank,
    logo,
    account,
    invoiceAcc,
    desc,
    invoiceType,
    isOpen,
    onClick,
    type
}: Props) {
    return (
        <TableRow
            onClick={onClick} className="group cursor-pointer hover:bg-gray-50">
            <TableCell>
                <AccountData
                    name={accountName}
                    disableActions
                >
                    {account}
                </AccountData>
            </TableCell>
            {type === InvoiceType.HISTORY &&
                <TableCell className="text-right">
                    {invoiceType === InvoiceDirection.IN ? (
                        <IoArrowBackOutline className="w-4 h-4" />
                    ) : (
                        <IoArrowForwardOutline className="w-4 h-4" />
                    )}
                </TableCell>
            }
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
            <TableCell>{date}</TableCell>
            {type !== InvoiceType.HISTORY && (
                <TableCell>{timeLeft}</TableCell>
            )}

            <TableCell>{desc}</TableCell>
            <TableCell className="text-content6">{status}</TableCell>

            {type === InvoiceType.RECEIVED &&
                <TableCell className="text-right">
                    {isOpen ? (
                        <ChevronUp className="w-4 h-4" />
                    ) : (
                        <ChevronDown className="w-4 h-4" />
                    )}
                </TableCell>
            }

        </TableRow>

    );
}