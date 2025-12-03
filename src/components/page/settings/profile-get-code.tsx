"use client";

import { Button } from "@heroui/react";
import React, { useState } from "react";
import { useTranslations } from "next-intl";
import SubtitledData from "@/components/atom/subtitle-data";
import ProfileChange from "./profile-change";
import Alert from "@/components/molecules/alert";
import { userInfoSendCode, userinfoVerify } from "@/actions/settings";
import { processResponse } from "@/lib/utils";
import ResponseModal, { ResponseFailed, ResponseSuccess } from "@/components/modal/response";
import TwoFactAuth from "@/components/molecules/two-fact-auth";
import { UserInfoCodeVerificationResponse } from "@/lib/data/types";
import Profile from "./profile";
import { useRouter } from "next/navigation";
import { MdOutlineChevronLeft } from "react-icons/md";

export default function ProfileGetCode(
    { changePhone, changeMessage }: { changePhone: string; changeMessage?: string }
) {
    const t = useTranslations("settings");
    const inputStyle = { container: "border rounded-md border-default py-xs px-md flex-1 w-full bg-white" };
    const [showProfileChange, setShowProfileChange] = useState(false);
    const [showProfile, setShowProfile] = useState(false);
    const [getCode, setCode] = useState(false);
    const [error, setError] = useState(undefined as string | undefined);
    const [isOpen, setIsOpen] = useState(false);
    const [success, setSuccess] = useState(false);
    const [confirm, setConfirm] = useState(false);
    const [message, setMessage] = useState(undefined as string | undefined);
    const [authCode, setAuthCode] = useState("");
    const router = useRouter();

    const handleOnPress = () => {
        setCode(true);
        userInfoSendCode("phone", "null", changePhone)
            .then(resp => {
                const response = processResponse(resp)
                setIsOpen(true)
                setSuccess(response.success);
                setMessage(response.message)

            })
            .catch(e => {
                if (e instanceof Error) {
                    setError(e.message);
                } else if (!!e) {
                    setError(e as string);
                }
            })
    }
    const handleConfirmOnPress = async () => {
        userinfoVerify("phone", authCode)
            .then(resp => {
                const response = processResponse(resp) as UserInfoCodeVerificationResponse
                setMessage(resp.message);
                const successStatus = (resp as any).resp_success ?? false;
                setSuccess(successStatus);
                setIsOpen(true)
                setConfirm(true)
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

    const resultModal = () => {
        setIsOpen(false);
        setSuccess(false);
    }
    const resultConfirmModal = () => {
        setIsOpen(false);
        setCode(false);
        setShowProfile(true);

    }
    if (showProfile) return <Profile />
    if (showProfileChange) return <ProfileChange />

    return (
        <>
            <div className="p-4 border-1 border-content3 mr-xl flex flex-col gap-2 max-w-[40rem]">
                <div className="flex gap-4">
                    <button
                        className="h-6 w-6 flex items-center justify-center bg-background border border-content4 rounded-sm"
                        onClick={cancel}
                    >
                        <MdOutlineChevronLeft size={12} />
                    </button>
                    <h1 className="mt-1">Баталгаажуулах</h1>
                </div>

                <div className="mt-2 mb-2">
                    <Alert title={t("note").toUpperCase()}>
                        {changeMessage}
                    </Alert>
                </div>
                <div className="grid grid-cols-3 gap-4">
                    {changePhone && (
                        <>
                            <div className="col-span-2">
                                <SubtitledData reversed classNames={inputStyle} subtitle={t("phone")}>{changePhone} </SubtitledData>
                                <input type="hidden" name="customerPhone" value={changePhone}/>
                            </div>

                            <Button
                                className="col-span-1 mt-1"
                                color="primary"
                                onPress={handleOnPress}
                            >
                                {t("get_verification_code")}
                            </Button>
                        </>
                    )}
                </div>


                {getCode && (
                    <>
                        <hr className="my-4 border-t border-gray-300" />
                        <div className="flex items-center gap-4">

                            <TwoFactAuth value={authCode} onChange={(val) => { setAuthCode(val) }} />
                            <Button
                                color="primary"
                                onPress={handleConfirmOnPress}
                            >
                                {t("verify")}
                            </Button>
                        </div>
                    </>
                )


                }
            </div>

            <ResponseModal
                size="sm"
                isOpen={isOpen}
                success={success}
                onClose={confirm ? resultConfirmModal : resultModal}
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
                    <ResponseFailed title={t("save")}>{error}</ResponseFailed>
                )}
            </ResponseModal>

        </>
    )
}
