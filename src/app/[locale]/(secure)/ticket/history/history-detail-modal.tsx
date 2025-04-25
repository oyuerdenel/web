"use client"
import { TicketHistory, TicketHistoryResponse } from "@/lib/data/types"
import { useTranslations } from "next-intl";
import { Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, ModalProps, useDisclosure } from "@heroui/react";
import { Children, useState } from "react";
import { Button } from "@/components/atom";
export default function HistoryDetailModal({
    historyItem,
    onClose,
    isOpen
}:{
    historyItem?: TicketHistory;
}   & Omit<ModalProps, "children">
){
    const t = useTranslations("transfer");
    return(
        <Modal onClose={onClose} isOpen={isOpen}>
            <ModalContent>
                <ModalHeader className="flex flex-col ml-1">
                    {t("ticket.deal-details")}
                </ModalHeader>
                <ModalBody>
                    <div className="flex flex-row items-center gap-md rounded-lg justify-center">
                        <div className={`w-[45px] h-[45px] content-center rounded-lg px-sm py-xs  text-center font-semibold text-background ${historyItem?.buy_sell === "BUY" ? "bg-primary-200" : "bg-secondary-100"}`}>
                            {historyItem?.buy_sell}
                        </div>
                        <div>
                            {historyItem?.deal_code}
                        </div>
                    </div>
                    <Section title={t("ticket.buy")}>
                        <Row
                            account={historyItem?.buy_acnt_code}
                            amount={historyItem?.buy_amount}
                            rate={historyItem?.buy_rate}
                            currency={historyItem?.buy_curr_code}
                        />
                    </Section>
                    <Section title={t("ticket.sell")}>
                        <Row
                            account={historyItem?.sell_acnt_code}
                            amount={historyItem?.sell_amount}
                            rate={historyItem?.sell_rate}
                            currency={historyItem?.sell_curr_code}
                        />
                    </Section>
                    <Section title={t("ticket.other")}>
                            <div className="text-right space-y-sm">
                                <div>{t("date")}</div>
                                <div>{t("description")}</div>
                                <div>{t("status")}</div>
                            </div>
                            <div className="space-y-sm">
                                <div>{historyItem?.deal_date}</div>
                                <div>{historyItem?.description}</div>
                                <div>
                                    <span className={`${historyItem?.status === "OPEN" ? "bg-default-100" : historyItem?.status === "CANCELLED" ? "bg-success-100" : "bg-default-100"} w-auto rounded-xl px-sm py-xs`}>
                                        {historyItem?.status_name}
                                    </span>
                                </div>
                            </div>
                    </Section>
                </ModalBody>
                <ModalFooter>
                    <Button variant="light" onPress={onClose}>
                        {t("close")}
                    </Button>
              </ModalFooter>
            </ModalContent>
        </Modal>
    )
}
function Section({children, title}:{children:React.ReactNode, title?:string }){
    return(
        <>
            <div className="flex flex-row items-center">
                <div>
                    {title}
                </div>
                <div className="flex-1 border-b border-gray-300 ml-sm">
                </div>
            </div>
            <div className="grid grid-cols-2 gap-lg py-sm">
                {children}
            </div>
        </>
    )
}
function Row({account, amount, rate, currency}:{account?:string, amount?:number, rate?:number, currency?:string}){
    const t = useTranslations("transfer");
    return(
        <>
            <div className="text-right space-y-sm">
                <div>{t("account")}</div>
                <div>{t("amount")}</div>
                <div>{t("ticket.rate")}</div>
                <div>{t("ticket.currency")}</div>
            </div>
            <div className="space-y-sm">
                <div>{account}</div>
                <div>{amount}</div>
                <div>{rate}</div>
                <div>{currency}</div>
            </div>
        </>
    )
}