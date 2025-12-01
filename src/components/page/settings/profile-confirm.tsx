"use client";

import { userinfoVerify } from "@/actions/settings";
import { Input } from "@/components/atom";
import { processResponse } from "@/lib/utils";
import { Button } from "@heroui/react";
import React, { useState } from "react";
import { useTranslations } from "next-intl";
import ResponseModal, { ResponseFailed, ResponseSuccess } from "@/components/modal/response";

export default function ProfileConfirm({ verifyType }: { verifyType: string }) {
    const t = useTranslations("settings");
    const [confirm, setConfirm] = useState("");
    const [success, setSuccess] = useState(false);
    const [message, setMessage] = useState(undefined as string | undefined);
    const [error, setError] = useState(undefined as string | undefined);
    const [isOpen, setIsOpen] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value } = e.target;
        setConfirm(value)
    };
    const handleOnPress = () => {
        userinfoVerify(verifyType, confirm)
            .then(resp => {
                const passwordResponse = processResponse(resp)
                setMessage(passwordResponse.message);
                setSuccess(passwordResponse.success);
                setIsOpen(true)
                console.log("passwordResponse", passwordResponse)
                console.log("message", passwordResponse.message)
            })
            .catch(e => {
                if (e instanceof Error) {
                    setError(e.message);
                } else if (!!e) {
                    setError(e as string);
                }
            })
    }
    const resultModal = () => {
        setIsOpen(false);
        setConfirm("");
    }
    return (
        <>
            <div className="p-6 border-1 border-content3 mr-xl flex flex-col gap-2 max-w-[40rem]">
                <Input
                    name="confirm"
                    label={t("verification_code")}
                    onChange={handleChange}

                    autoComplete="off"
                    value={confirm}
                />
                {/* <Button color="secondary" onPress={cancel}> {t("back")} </Button> */}

                <Button
                    color="primary"
                    onPress={handleOnPress}
                >
                    {t("verify")}
                </Button>
            </div>

            <ResponseModal
                size="sm"
                isOpen={isOpen}
                success={success}
                onClose={resultModal}
                backdrop={"blur"}
                isDismissable={false}
                hideCloseButton={true}
            >
                {success && (
                    <ResponseSuccess
                        title={t("success")}
                    >
                        <div>
                            {message}
                        </div>
                    </ResponseSuccess>
                )}
                {!success && (
                    <ResponseFailed title={t("failed")}>{message}</ResponseFailed>
                )}
            </ResponseModal>
        </>
    )
}
