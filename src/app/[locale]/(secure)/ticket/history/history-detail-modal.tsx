"use client"
import { TicketHistory, TicketHistoryResponse } from "@/lib/data/types"
import { useTranslations } from "next-intl";
import { Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, useDisclosure } from "@heroui/react";
import { useState } from "react";
import { Button } from "@/components/atom";
export default function HistoryDetailModal({
    historyItem,
    isOpen,
    onOpen,
    onClose
}:{
    historyItem?: TicketHistory;
    isOpen: boolean;
    onOpen: () => void;
    onClose: () => void;
}){
    const t = useTranslations("transfer");
    const handleModalClose = () => {
        onClose();
    };
    return(
        <Modal onClose={handleModalClose} isOpen={isOpen}>
            <ModalContent>
                <ModalHeader className="flex flex-col ml-1">
                    {t("ticket.deal-details")}
                </ModalHeader>
                <ModalBody>
                    {
                        <div>
                            <div className="flex flex-row items-center">
                                <div>

                                </div>
                                <div>
                                    {historyItem?.deal_code}
                                </div>
                            </div>
                            <div className="flex flex-row items-center">
                                <div>
                                    Банкны авах
                                </div>
                                <div className="flex-1 border-b border-gray-300 ml-sm">
                                </div>
                            </div>
                            <div className="flex flex-row gap-lg justify-center py-sm">
                                <div>
                                    <div>Данс</div>
                                    <div>Дүн</div>
                                    <div>Авах Валют</div>
                                    <div>Ханш</div>
                                </div>
                                <div>
                                    <div>MN3500380080000002401</div>
                                    <div>5362500</div>
                                    <div>1500.0</div>
                                    <div>MNT</div>
                                </div>
                            </div>
                            <div className="flex flex-row items-center">
                                <div>
                                    Банкны зарах
                                </div>
                                <div className="flex-1 border-b border-gray-300 ml-sm">
                                </div>
                            </div>
                            <div className="flex flex-row gap-lg justify-center py-sm">
                                <div>
                                    <div>Данс</div>
                                    <div>Дүн</div>
                                    <div>Авах Валют</div>
                                    <div>Ханш</div>
                                </div>
                                <div>
                                    <div>MN860038008080116305</div>
                                    <div>5362500</div>
                                    <div>1500.0</div>
                                    <div> USD</div>
                                </div>
                            </div>
                            <div className="flex flex-row items-center">
                                <div>
                                    Бусад
                                </div>
                                <div className="flex-1 border-b border-gray-300 ml-sm">
                                </div>
                            </div>
                            <div className="flex flex-row gap-lg justify-center py-sm">
                                <div>
                                    <div>Утга</div>
                                    <div>Огноо</div>
                                    <div>Төлөв</div>
                                </div>
                                <div>
                                    <div>oyu</div>
                                    <div>2025-04-18</div>
                                    <div className={`${historyItem?.status === "OPEN" ? "bg-default-100" : historyItem?.status === "CANCELLED" ? "bg-success-100" : "bg-default-100"} rounded-xl px-sm py-xs`}>
                                        {historyItem?.status_name}
                                    </div>
                                </div>
                            </div>
                        </div>
                    }
                </ModalBody>
                <ModalFooter>
                    <Button color="danger" variant="light" onPress={onClose}>
                        Close
                    </Button>
              </ModalFooter>
            </ModalContent>
        </Modal>
    )
}