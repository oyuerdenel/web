"use client";

import React, { useState } from "react";
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Button,
    useDisclosure,
} from "@heroui/react";
import TwoFactAuth from "../molecules/two-fact-auth";
import { verificationSendCode, verificationVerify } from "@/actions/settings";

export default function PasswordVerifyModal({
    isOpen,
    onOpenChange,
    onClose,
    phone,
    message,
    onSubmit

}: {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    onClose: () => void;
    phone: string;
    message?: string;
    onSubmit?: (vCode: string) => void;
}) {
    const [vCode, setVCode] = useState("");
    // const [vId, setVId] = useState("");
    const [error, setError] = useState(undefined as string | undefined);
    // const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const handleResetCode = () => {
        verificationSendCode("TX_PWD", "PHONE", phone)
            .then(resp => {
                const verifyData = resp.data;
                // setVId(verifyData.v_id);

            })
            .catch(e => {
                if (e instanceof Error) {
                    setError(e.message);
                } else if (!!e) {
                    setError(e as string);
                }
            })
    }

       
    return (
        <>
            <Modal
                isOpen={isOpen}
                onOpenChange={(open) => {
                    onOpenChange(open);
                    if (!open) setVCode("");

                }}
                backdrop="blur"
                size="sm"
                isDismissable={false}
            >
                <ModalContent>
                    <>
                        <ModalHeader>
                            Баталгаажуулах
                        </ModalHeader>

                        <ModalBody>
                            <div className="flex flex-col gap-4">
                                <p className="text-sm">
                                    {message
                                        ? message.replace(
                                            "дугаар",
                                            `${phone.replace(/^(\d{4})/, "****")} дугаар`
                                        )
                                        : ""}
                                </p>

                                <TwoFactAuth
                                    value={vCode}
                                    onChange={v => setVCode(v)}
                                />

                                <p className="text-sm text-primary-500 cursor-pointer hover:underline"
                                    onClick={handleResetCode}
                                >
                                    Дахин код авах
                                </p>
                            </div>
                        </ModalBody>

                        <ModalFooter>
                            <Button
                                variant="light"
                                onPress={onClose}
                            >
                                Буцах
                            </Button>

                            <Button
                                color="primary"
                                onPress={() => onSubmit && onSubmit(vCode)}
                                isDisabled={vCode.length !== 6}
                            >
                                Баталгаажуулах
                            </Button>
                        </ModalFooter>
                    </>
                </ModalContent>
            </Modal>
        </>
    );
}