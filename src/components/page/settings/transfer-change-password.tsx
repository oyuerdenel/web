"use client";

import { settingsMethod, verificationSendCode, verificationVerify } from "@/actions/settings";
import { processResponse } from "@/lib/utils";
import { Select, SelectItem } from "@heroui/react";
import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import ResponseModal, { ResponseFailed, ResponseSuccess } from "@/components/modal/response";
import { getSession } from "next-auth/react";
import SixDigitPasswordSection from "./sixDigitPasswordSection";
import FourDigitPasswordSection from "./fourDigitPasswordSection";
import TextPasswordSection from "./textPasswordSection";
import PasswordVerifyModal from "@/components/organism/password-verify-modal";
import Separator from "@/components/atom/separator";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function TransferChangePassword() {
    const [error, setError] = useState(undefined as string | undefined);
    const [success, setSuccess] = useState(false);
    const [message, setMessage] = useState(undefined as string | undefined);
    const [isOpenResultModal, setIsOpenResultModal] = useState(false);
    const [confirmPassword, setConfirmPassword] = useState(false)
    const [isOpen, setIsOpen] = useState(false);
    const t = useTranslations("settings");

    const [oldCode, setOldCode] = useState("");
    const [newCode, setNewCode] = useState("");
    const [repeatCode, setRepeatCode] = useState("");

    const [phone, setPhone] = useState("");
    const [vId, setVId] = useState("");

    const [verifyMessage, setVerifyMessage] = useState<string | undefined>();
    const [verifySuccess, setVerifySuccess] = useState(false);
    const [method, setMethod] = useState<string | undefined>("");
    const [resetKey, setResetKey] = useState(0);
    const { data: session, update } = useSession();
    const router = useRouter();

    const [passwordType, setPasswordType] = useState<"sixNumber" | "fourNumber" | "text">("sixNumber");
    const [sectionErrors, setSectionErrors] =
        useState<Record<string, string>>({});

    const passwordOptions = [
        { key: "sixNumber", label: "6 оронтой нууц үг /тоо/" },
        { key: "fourNumber", label: "4 оронтой нууц үг /тоо/" },
        { key: "text", label: "Үсэг, тэмдэгт, тооноос бүрдсэн нууц үг" },
    ] as const;

    const validate = () => {
        const errors: Record<string, string> = {};

        if (!oldCode) {
            errors.oldCode = "Хуучин нууц үгээ оруулна уу";
        } else {
            if (method === "ALPHANUMERIC") {
                if (oldCode.length < 8) {
                    errors.oldCode = "Хамгийн багадаа 8 тэмдэгт";
                }
            }

            if (method === "6_DIGIT_CODE") {
                if (!/^\d{6}$/.test(oldCode)) {
                    errors.oldCode = "6 оронтой тоо оруулна уу";
                }
            }

            if (method === "4_DIGIT_CODE") {
                if (!/^\d{4}$/.test(oldCode)) {
                    errors.oldCode = "4 оронтой тоо оруулна уу";
                }
            }
        }

        
        if (!newCode) {
            errors.newCode = "Шинэ нууц үг оруулна уу";
        } else {
            if (passwordType === "sixNumber" && !/^\d{6}$/.test(newCode)) {
                errors.newCode = "6 оронтой тоо байх ёстой";
            }

            if (passwordType === "fourNumber" && !/^\d{4}$/.test(newCode)) {
                errors.newCode = "4 оронтой тоо байх ёстой";
            }

            if (passwordType === "text" && newCode.length < 8) {
                errors.newCode = "Хамгийн багадаа 8 тэмдэгт";
            }
        }

        if (!repeatCode) {
            errors.repeatCode = "Давтан нууц үг оруулна уу";
        } else {
            if (passwordType === "sixNumber" && !/^\d{6}$/.test(repeatCode)) {
                errors.repeatCode = "6 оронтой тоо байх ёстой";
            }

            if (passwordType === "fourNumber" && !/^\d{4}$/.test(repeatCode)) {
                errors.repeatCode = "4 оронтой тоо байх ёстой";
            }

            if (passwordType === "text" && repeatCode.length < 8) {
                errors.repeatCode = "Хамгийн багадаа 8 тэмдэгт";
            }
        }

        if (newCode !== repeatCode) {
            errors.repeatCode = "Нууц үг хоорондоо таарахгүй байна";
        }

        return errors;
    };

    useEffect(() => {
        getSession().then(session => {
            if (session) {
                setPhone(session.user.mobile);
                setMethod(session.txpwd_method);
                console.log("session user method", session.txpwd_method);
            }
        });
    }, [])

    const handleSixDigitSubmit = () => {
        const validationErrors = validate();

        if (Object.keys(validationErrors).length > 0) {
            setSectionErrors(validationErrors);
            return;
        }

        // validation OK → SMS явуулна
        verificationSendCode("TX_PWD", "PHONE", phone)
            .then(resp => {
                setVId(resp.data.v_id);
                setMessage(resp.message);
                setIsOpen(true);
            })
            .catch(e => {
                setError(e instanceof Error ? e.message : String(e));
            });
    };

    const handleVerifySubmit = async (vCodeFromModal: string) => {
        if (!vId) return;
        try {
            const rsp = await verificationVerify(vId, vCodeFromModal);
            const response = processResponse(rsp) as any;

            if (!response.verified) {
                setError(t("verification-failed"));
                return;
            }
            let methodToSend: "ALPHANUMERIC" | "6_DIGIT_CODE" | "4_DIGIT_CODE";
            if (passwordType === "text") {
                console.log(" text ajillaj baina2")
                methodToSend = "ALPHANUMERIC";
            } else if (passwordType === "sixNumber") {
                console.log(" six ajillaj baina2")
                methodToSend = "6_DIGIT_CODE";
            } else {
                console.log(" four ajillaj baina2")
                methodToSend = "4_DIGIT_CODE";
            }

            const resp = await settingsMethod(methodToSend, oldCode, newCode);

            await update({
                txpwd_method: methodToSend,
            });
            setIsOpen(false);
            setVerifyMessage(resp.message);
            setVerifySuccess(resp.success);
            setIsOpenResultModal(true);

        } catch (e) {
            setVerifySuccess(false);
            setIsOpenResultModal(true);
            if (e instanceof Error) setError(e.message);
            else if (e) setError(e as string);
        }
    };




    const resultModal = () => {
        setIsOpenResultModal(false);
        setVerifySuccess(false);
        setVerifyMessage(undefined);
        setError(undefined);

        setOldCode("");
        setNewCode("");
        setRepeatCode("");
        setResetKey(prev => prev + 1);

        router.push("/accounts");
    }
    return (
        <>
            <div className="px-4 pt-2 border-1 border-content3 mr-xl  flex flex-col gap-2 max-w-[40rem]">

                <p className="">Нууц үгийн төрлөө сонгоно уу</p>
                <Select
                    // label="Нууц үгийн төрөл"
                    name="passwordType"
                    selectedKeys={[passwordType]}
                    className="max-w-md"
                    onSelectionChange={(keys) => {
                        const selected = Array.from(keys)[0] as
                            | "sixNumber"
                            | "fourNumber"
                            | "text";

                        setNewCode("");
                        setRepeatCode("");

                        setResetKey(prev => prev + 1);
                        setPasswordType(selected);
                    }}
                >
                    {passwordOptions.map((option) => (
                        <SelectItem key={option.key}>
                            {option.label}
                        </SelectItem>
                    ))}
                </Select>
                <Separator className="my-xs" />

                {passwordType === "sixNumber" && (
                    <SixDigitPasswordSection
                        oldCode={oldCode}
                        newCode={newCode}
                        repeatCode={repeatCode}
                        setOldCode={setOldCode}
                        setNewCode={setNewCode}
                        setRepeatCode={setRepeatCode}
                        errors={sectionErrors}
                        method={method}
                        key={resetKey}
                        onSubmit={handleSixDigitSubmit}
                    />
                )}

                {passwordType === "fourNumber" && (
                    <FourDigitPasswordSection
                        oldCode={oldCode}
                        newCode={newCode}
                        repeatCode={repeatCode}
                        setOldCode={setOldCode}
                        setNewCode={setNewCode}
                        setRepeatCode={setRepeatCode}
                        errors={sectionErrors}
                        method={method}
                        key={resetKey}
                        onSubmit={handleSixDigitSubmit}
                    />
                )}

                {passwordType === "text" && (
                    <TextPasswordSection
                        oldCode={oldCode}
                        newCode={newCode}
                        repeatCode={repeatCode}
                        setOldCode={setOldCode}
                        setNewCode={setNewCode}
                        setRepeatCode={setRepeatCode}
                        errors={sectionErrors}
                        method={method}
                        key={resetKey}
                        onSubmit={handleSixDigitSubmit}
                    />
                )}
            </div>
            <PasswordVerifyModal
                isOpen={isOpen}
                onOpenChange={(open) => setIsOpen(open)}
                onClose={() => setIsOpen(false)}
                phone={phone}
                message={message}
                onSubmit={handleVerifySubmit}
            >
            </PasswordVerifyModal>

            <ResponseModal
                size="sm"
                isOpen={isOpenResultModal}
                success={verifySuccess}
                backdrop={"blur"}
                onClose={resultModal}
                isDismissable={false}
            >
                {verifySuccess && (
                    <ResponseSuccess
                        title={t("success")}
                    >
                        <div>
                            {verifyMessage}
                        </div>
                    </ResponseSuccess>
                )}

                {!verifySuccess && (
                    <ResponseFailed title="Амжилтгүй">{verifyMessage}</ResponseFailed>
                )}
            </ResponseModal>
        </>
    )
}
