"use client";

import { Button, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, Textarea } from "@heroui/react";
import { useTranslations } from "next-intl";
import { HiOutlineXMark } from "react-icons/hi2";

interface RejectModalProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
}
export default function RejectModal({ isOpen, onOpenChange }: RejectModalProps) {
    const t = useTranslations("paymentRequest");
    return (
        <>
            <Modal
                isOpen={isOpen}
                isDismissable={false}
                onOpenChange={onOpenChange}
                scrollBehavior="inside"
                backdrop="blur"
                size="xl"
                placement="center"
                hideCloseButton
            >
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader>{t("reject")}</ModalHeader>
                            <ModalBody className="flex flex-col items-center text-center gap-4">
                                <div className="border-2 border-red-300 rounded-full p-2">
                                    <HiOutlineXMark className="text-red-300 text-5xl" />
                                </div>

                                <div className="space-y-2">
                                    <p className="text-2xl font-bold">
                                        {t("reject-invoice")}
                                    </p>
                                    <div className="space-y-0.5 text-content6">
                                        <p>{t("reject-reason")}</p>
                                        <p>{t("reject-notification")}</p>
                                    </div>

                                </div>

                                <Textarea
                                    label={t("reason")}
                                    placeholder={t("reject-placeholder")}
                                    variant="bordered"
                                    labelPlacement="outside"
                                    className="w-full  focus:content1 focus:ring-0"
                                    classNames={{
                                        label: "text-content6 text-left",
                                    }}
                                />
                            </ModalBody>
                            <ModalFooter>
                                <Button color="default" onPress={onClose}>
                                    {t("cancel-submit")}
                                </Button>
                                <Button color="primary" onPress={() => {
                                    onClose();
                                }}>
                                    {t("reject-submit")}
                                </Button>
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </>
    )
}
