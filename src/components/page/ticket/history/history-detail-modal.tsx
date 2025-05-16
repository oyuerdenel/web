"use client"
import { TicketHistory, TicketHistoryResponse } from "@/lib/data/types"
import { useTranslations } from "next-intl";
import { Chip, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, ModalProps, useDisclosure } from "@heroui/react";
import { Children, useState } from "react";
import { Button } from "@/components/ui/button";
export default function HistoryDetailModal({
    historyItem,
    onClose,
    ...props
} : Omit<ModalProps, "children"> & { historyItem?: TicketHistory }
){
    const t = useTranslations("transfer");
    return(
        <Modal onClose={onClose} {...props}>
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
                            description={t("account")}
                            value={historyItem?.buy_acnt_code}
                        />
                        <Row
                            description={t("amount")}
                            value={historyItem?.buy_amount.toString()}
                        />
                        <Row
                            description={t("ticket.rate")}
                            value={historyItem?.buy_rate.toString()}
                        />
                        <Row
                            description={t("currency")}
                            value={historyItem?.buy_curr_code}
                        />
                    </Section>
                    <Section title={t("ticket.sell")}>
                        <Row
                            description={t("account")}
                            value={historyItem?.sell_acnt_code}
                        />
                        <Row
                            description={t("amount")}
                            value={historyItem?.sell_amount.toString()}
                        />
                        <Row
                            description={t("ticket.rate")}
                            value={historyItem?.sell_rate.toString()}
                        />
                        <Row
                            description={t("currency")}
                            value={historyItem?.sell_curr_code}
                        />
                    </Section>
                    <Section title={t("ticket.other")}>
                        <div className="text-right space-y-sm">
                            <Row
                                description={t("date")}
                                value={historyItem?.deal_date}
                            />
                            <Row
                                description={t("description")}
                                value={historyItem?.description}
                            />
                            <div className="flex flex-row gap-lg items-center">
                                <div className="flex basis-1/2 justify-end items-end">{t("status")}</div>
                                <div className="flex basis-1/2">
                                    <Chip className={`${historyItem?.status === "OPEN" ? "bg-default-100" : historyItem?.status === "CANCELLED" ? "bg-danger-100" : "bg-success-100"} rounded-xl px-sm py-xs`}>
                                        {historyItem?.status_name}
                                    </Chip>
                                </div>
                            </div>
                        </div>
                    </Section>
                </ModalBody>
                <ModalFooter>
                    <Button onClick={onClose}>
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
            <div className="text-right space-y-sm">
                {children}
            </div>
        </>
    )
}
function Row({description, value}:{description:string, value?:string}){
    const t = useTranslations("transfer");
    return(
        <div className="flex flex-row gap-lg items-center">
            <div className="flex basis-1/2 justify-end">{description}</div>
            <div className="flex basis-1/2 justify-start">{value}</div>
        </div>
    )
}