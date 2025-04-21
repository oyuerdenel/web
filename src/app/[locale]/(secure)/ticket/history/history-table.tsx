"use client"
import { TicketHistory, TicketHistoryResponse } from "@/lib/data/types"
import { formatIban } from "@/lib/utils"
import { TableWidth } from "./history-header";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import SubtitledData from "@/components/atom/subtitle-data";
import MoneySpan from "@/components/atom/money-span";
import HistoryHeader from "./history-header";
import { useTranslations } from "next-intl";
import { Modal, ModalBody, ModalContent, ModalHeader, useDisclosure } from "@heroui/react";
import { useState } from "react";
import HistoryDetailModal from "./history-detail-modal";
export default function TicketHistoryList({history}:{history:TicketHistoryResponse}){
    const t = useTranslations("transfer");
    const [selected, setSelected] = useState( undefined as TicketHistory| undefined);
    const handleClick = (item:TicketHistory) => {
        setSelected(item);
        onOpen();
    }
    const { isOpen, onOpen, onClose } = useDisclosure();
    return(
        <HistoryHeader>
            <TableBody>
                {
                    history?.history?.length > 0 ? (
                        <>
                            {history?.history?.map((item,index)=>(
                                <TableRow key={index} onClick={()=>handleClick(item)} className="hover:bg-content2 hover:border-b hover:border-b-primary cursor-pointer transition-colors font-semibold">
                                    <TableCell className={`${TableWidth.date}`}>
                                        {item.deal_date}
                                    </TableCell>
                                    <TableCell className={`${TableWidth.deal_code}`}>
                                        {item.deal_code}
                                    </TableCell>
                                    <TableCell className={`${TableWidth.buy}`}>
                                        <SubtitledData
                                            subtitle={item.buy_rate==1?item.buy_rate:<MoneySpan decimalSameStyle>{item.buy_rate}</MoneySpan>}
                                        >
                                            <MoneySpan decimalSameStyle currency={item.buy_curr_code}>{item.buy_amount}</MoneySpan>
                                        </SubtitledData>
                                    </TableCell>
                                    <TableCell className={`${TableWidth.sell} text-end`}>
                                        <SubtitledData
                                            subtitle={item.sell_rate==1?item.sell_rate:<MoneySpan decimalSameStyle>{item.sell_rate}</MoneySpan>}
                                        >
                                            <MoneySpan decimalSameStyle currency={item.sell_curr_code}>{item.sell_amount}</MoneySpan>
                                        </SubtitledData>
                                    </TableCell>
                                    <TableCell className={`${TableWidth.deal_code}`}>
                                        {formatIban(item.buy_acnt_code)}
                                    </TableCell>
                                    <TableCell className={`${TableWidth.deal_code}`}>
                                        {formatIban(item.sell_acnt_code)}
                                    </TableCell>
                                    <TableCell className={`${TableWidth.status}`}>
                                        <div className={`${item.status === "OPEN" ? "bg-default-100" : item.status === "CANCELLED" ? "bg-success-100" : "bg-default-100"} rounded-xl px-sm py-xs`}>
                                            {item.status_name}
                                        </div>
                                    </TableCell>
                                    <TableCell className={`${TableWidth.description}`}>
                                        {item.description}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </>
                    ) : (
                        <TableRow>
                            <TableCell className="h-48 text-center">{t("empty")}</TableCell>
                        </TableRow>
                    )
                }
            </TableBody>
            <HistoryDetailModal
                historyItem={selected}
                isOpen={isOpen}
                onOpen={onOpen}
                onClose={onClose}
            />
        </HistoryHeader>
    )
}