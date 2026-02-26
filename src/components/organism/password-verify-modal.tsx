"use client";

import React, { useCallback, useState } from "react";
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Button,
} from "@heroui/react";
import { verificationSendCode } from "@/actions/settings";
import PasswordTimer from "./password-timer";
import { useTranslations } from "next-intl";
import NumberInput from "../molecules/number-input";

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
    const [error, setError] = useState(undefined as string | undefined);
    const [canResend, setCanResend] = useState(false);
    const [timerKey, setTimerKey] = useState(0);
    const t = useTranslations("settings");

    const handleResetCode = () => {
        verificationSendCode("TX_PWD", "PHONE", phone)
            .catch(e => {
                setError(e instanceof Error ? e.message : String(e));
            });
    };
    const handleChange = useCallback((open: boolean) => {
        onOpenChange(open);
        if (open) {
            setCanResend(false);
            setTimerKey((k) => k + 1);
            setVCode("");
        }
    }, [onOpenChange]);

    const handleOnPress = () => {
        if (onSubmit) {
            onSubmit(vCode);
        }
    };

    return (
        <>
            <Modal
                isOpen={isOpen}
                onOpenChange={handleChange}
                backdrop="blur"
                size="sm"
                isDismissable={false}
            >
                <ModalContent>
                    <>
                        <ModalHeader>
                            <p className="mr-10">{t("verify")}</p>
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

                                <NumberInput
                                    value={vCode}
                                    onChange={v => setVCode(v)}
                                />
                                <div className="flex items-center gap-2">
                                    <p
                                        className={`text-sm ${canResend
                                            ? "text-primary-500 cursor-pointer hover:underline"
                                            : "text-content5 cursor-not-allowed"
                                            }`}
                                        onClick={() => {
                                            if (!canResend) return;

                                            handleResetCode();
                                            setCanResend(false);
                                            setTimerKey((k) => k + 1);
                                        }}
                                    >
                                        {t("new-code")}
                                    </p>
                                    <PasswordTimer
                                        key={timerKey}
                                        onExpire={() => setCanResend(true)}
                                    />
                                </div>
                            </div>
                        </ModalBody>

                        <ModalFooter>
                            <Button
                                variant="light"
                                onPress={onClose}
                            >
                                {t("back")}
                            </Button>
                            <Button
                                color="primary"
                                onPress={handleOnPress}
                                isDisabled={vCode.length !== 6}
                            >
                                {t("verify")}
                            </Button>
                        </ModalFooter>
                    </>
                </ModalContent>
            </Modal>
        </>
    );
}