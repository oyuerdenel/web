"use client"
import { TicketHistory, TicketHistoryResponse } from "@/lib/data/types"
import { formatIban } from "@/lib/utils"
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import SubtitledData from "@/components/atom/subtitle-data";
import MoneySpan from "@/components/atom/money-span";
import HistoryHeader from "./history-header";
import { useTranslations } from "next-intl";
import { Chip, useDisclosure } from "@heroui/react";
import { useState } from "react";
import HistoryDetailModal from "./history-detail-modal";
import Cell from "@/components/atom/table-cell";
import IbanSpan from "@/components/atom/iban-span";
export default function TicketHistoryList({
    history
}:{
    history:TicketHistoryResponse
}){
    const t = useTranslations("transfer");
    const [selected, setSelected] = useState( undefined as TicketHistory| undefined);
    const handleClick = (item:TicketHistory) => {
        setSelected(item);
        onOpen();
    }
    const { isOpen, onOpen, onClose } = useDisclosure();
    return(
        <HistoryHeader >
            <TableBody>
                {
                    history?.history?.length > 0 ? (
                        <>
                            {history?.history?.map((item,index)=>(
                                <TableRow key={index} onClick={()=>handleClick(item)} className="hover:bg-content2 hover:border-b hover:border-b-primary cursor-pointer transition-colors font-semibold">
                                    <Cell>
                                        {item.deal_date}
                                    </Cell>
                                    <Cell>
                                        {item.deal_code}
                                    </Cell>
                                    <Cell cellAlign="end">
                                        <SubtitledData
                                            subtitle={item.buy_rate==1?item.buy_rate:<MoneySpan decimalSameStyle>{item.buy_rate}</MoneySpan>}
                                        >
                                            <MoneySpan decimalSameStyle currency={item.buy_curr_code}>{item.buy_amount}</MoneySpan>
                                        </SubtitledData>
                                    </Cell>
                                    <Cell>
                                        <SubtitledData
                                            subtitle={item.sell_rate==1?item.sell_rate:<MoneySpan decimalSameStyle>{item.sell_rate}</MoneySpan>}
                                        >
                                            <MoneySpan decimalSameStyle currency={item.sell_curr_code}>{item.sell_amount}</MoneySpan>
                                        </SubtitledData>
                                    </Cell>
                                    <Cell>
                                        <IbanSpan>{item.buy_acnt_code}</IbanSpan>
                                    </Cell>
                                    <Cell>
                                        <IbanSpan>{item.sell_acnt_code}</IbanSpan>
                                    </Cell>
                                    <Cell>
                                        <Chip variant="flat" color={`${item.status === "OPEN" ? "default" : item.status === "CANCELLED" ? "danger" : "success"}`}>
                                            {item.status_name}
                                        </Chip>
                                    </Cell>
                                    <Cell>
                                        {item.description}
                                    </Cell>
                                </TableRow>
                            ))}
                        </>
                    ) : (
                        <TableRow>
                            <TableCell className="h-48 text-center">{t("list-empty")}</TableCell>
                        </TableRow>
                    )
                }
            </TableBody>
            <HistoryDetailModal
                historyItem={selected}
                onClose={onClose}
                isOpen={isOpen}
            />
        </HistoryHeader>
    )
}