"use client";

import { Input } from "@/components/atom";
import { Button } from "@heroui/react";
import React, { useState } from "react";
import { useTranslations } from "next-intl";
import SubtitledData from "@/components/atom/subtitle-data";
import ProfileChange from "./profile-change";
import ProfileConfirm from "./profile-confirm";
import Alert from "@/components/molecules/alert";
import { userInfoSendCode } from "@/actions/settings";
import { processResponse } from "@/lib/utils";

export default function ProfileGetCode(
    { changePhone, changeEmail, changeMessage }: { changePhone: string; changeEmail: string, changeMessage?: string }
) {
    const t = useTranslations("settings");
    const inputStyle = { container: "border rounded-md border-default py-xs px-md flex-1 w-full" };
    const [showProfileChange, setShowProfileChange] = useState(false);
    const [showProfileConfirm, setShowProfileConfirm] = useState(false);
    const [success, setSuccess] = useState(false);
    const [message, setMessage] = useState(undefined as string | undefined);
    const [error, setError] = useState(undefined as string | undefined);
    const [verifyType, setVerifyType] = useState("");



    const handleOnPress = () => {
        setShowProfileConfirm(true);
        const verify = changeEmail ? "email" : "phone";
        setVerifyType(verify);
        userInfoSendCode(verify, changeEmail, changePhone)
            .then(resp => {
                const response = processResponse(resp)
                setMessage(response.message);
                setSuccess(response.success);

            })
            .catch(e => {
                if (e instanceof Error) {
                    setError(e.message);
                } else if (!!e) {
                    setError(e as string);
                }
            })
    }

    const cancel = () => {
        setShowProfileChange(true);
    }
    return (
        <>
            {showProfileChange ? (<ProfileChange />) : (
                showProfileConfirm ? (<ProfileConfirm verifyType={verifyType}/>) : (
                    <div className="p-6 border-1 border-content3 mr-xl flex flex-col gap-2 max-w-[40rem]">
                        <Alert title={t("note").toUpperCase()}>
                            {changeMessage}
                        </Alert>
                        {changePhone &&
                            <>
                                <SubtitledData reversed classNames={inputStyle} subtitle={t("phone")}>{changePhone}</SubtitledData>
                                <input type="hidden" name="customerPhone" value={changePhone} />

                            </>
                        }
                        {changeEmail &&
                            <>
                                <SubtitledData reversed classNames={inputStyle} subtitle={t("email-address")}>{changeEmail}</SubtitledData>
                                <input type="hidden" name="customerEmail" value={changeEmail} />
                            </>

                        }
                        <div className="grid grid-cols-2 gap-4">
                            <Button color="secondary" onPress={cancel}> {t("back")} </Button>
                            <Button color="primary" onPress={handleOnPress}> {t("get-verification-code")} </Button>
                        </div>

                    </div>
                )

            )}

        </>
    )
}
