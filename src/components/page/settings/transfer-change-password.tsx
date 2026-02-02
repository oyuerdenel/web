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
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function TransferChangePassword() {
    const [error, setError] = useState(undefined as string | undefined);
    const [message, setMessage] = useState(undefined as string | undefined);
    const [isOpenResultModal, setIsOpenResultModal] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const t = useTranslations("settings");

    const [oldCode, setOldCode] = useState("");
    const [newCode, setNewCode] = useState("");
    const [repeatCode, setRepeatCode] = useState("");

    const [phone, setPhone] = useState("");
    const [vId, setVId] = useState("");
    const [verified, setVerified] = useState<boolean>(false);

    const [codeMessage, setCodeMessage] = useState<string | undefined>();
    const [verifyMessage, setVerifyMessage] = useState<string | undefined>();
    const [verifySuccess, setVerifySuccess] = useState(false);
    const [method, setMethod] = useState<string | undefined>("");
    const [resetKey, setResetKey] = useState(0);
    const { data: session, update } = useSession();
    const [verifyModalKey, setVerifyModalKey] = useState(0);
    const router = useRouter();

    const [passwordType, setPasswordType] = useState<"sixNumber" | "fourNumber" | "text">("sixNumber");
    const [sectionErrors, setSectionErrors] =
        useState<Record<string, string>>({});

    const passwordOptions = [
        { key: "sixNumber", label: t("six-digit") },
        { key: "fourNumber", label: t("four-digit") },
        { key: "text", label: t("text-password") },
    ] as const;

    const validate = () => {
        const errors: Record<string, string> = {};

        if (!oldCode) {
            errors.oldCode = t("old-password");
        } else {
            if (method === "ALPHANUMERIC") {
                if (oldCode.length < 8) {
                    errors.oldCode = t("characters");
                }
            }

            if (method === "6_DIGIT_CODE") {
                if (!/^\d{6}$/.test(oldCode)) {
                    errors.oldCode = t("six-number");
                }
            }

            if (method === "4_DIGIT_CODE") {
                if (!/^\d{4}$/.test(oldCode)) {
                    errors.oldCode = t("four-number");
                }
            }
        }


        if (!newCode) {
            errors.newCode = t("new-pass");
        } else {
            if (passwordType === "sixNumber" && !/^\d{6}$/.test(newCode)) {
                errors.newCode = t("six-number");
            }

            if (passwordType === "fourNumber" && !/^\d{4}$/.test(newCode)) {
                errors.newCode = t("four-number");
            }

            if (passwordType === "text" && newCode.length < 8) {
                errors.newCode = t("characters");
            }
        }

        if (!repeatCode) {
            errors.repeatCode = t("repeat-pass");
        } else {
            if (passwordType === "sixNumber" && !/^\d{6}$/.test(repeatCode)) {
                errors.repeatCode = t("six-number");
            }

            if (passwordType === "fourNumber" && !/^\d{4}$/.test(repeatCode)) {
                errors.repeatCode = t("four-number");
            }

            if (passwordType === "text" && repeatCode.length < 8) {
                errors.repeatCode = t("characters");
            }
        }

        if (newCode !== repeatCode) {
            errors.repeatCode = t("not-match");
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
            const message = rsp.message
            const response = processResponse(rsp) as any;
            if (!response.verified) {
                setCodeMessage(message);
                setIsOpenResultModal(true);
                setVerifySuccess(false);
                return;

            }
            let methodToSend: "ALPHANUMERIC" | "6_DIGIT_CODE" | "4_DIGIT_CODE";
            if (passwordType === "text") {
                methodToSend = "ALPHANUMERIC";
            } else if (passwordType === "sixNumber") {
                methodToSend = "6_DIGIT_CODE";
            } else {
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
            setError(e instanceof Error ? e.message : String(e));
        }
    };
    const clearFieldError = (field: string) => {
        setSectionErrors(prev => {
            if (!prev[field]) return prev;
            const updated = { ...prev };
            delete updated[field];
            return updated;
        });
    };

    const resultModal = () => {
        setIsOpenResultModal(false);
        setCodeMessage("");
        setVerifyModalKey((k) => k + 1);

        if (verifySuccess) {
            setVerifySuccess(false);
            setVerifyMessage(undefined);
            setError(undefined);

            setOldCode("");
            setNewCode("");
            setRepeatCode("");
            setResetKey(prev => prev + 1);

            router.push("/accounts");
        }
    };
    return (
        <>
            <div className="py-6 pl-8 border-1 border-content3 mr-xl  flex flex-col gap-2 max-w-[40rem]">
                <p className="">{t("password-type")}</p>
                <Select
                    name="passwordType"
                    selectedKeys={[passwordType]}
                    className="max-w-md pb-2"
                    onSelectionChange={(keys) => {
                        const selected = Array.from(keys)[0] as
                            | "sixNumber"
                            | "fourNumber"
                            | "text";

                        setNewCode("");
                        setRepeatCode("");

                        setSectionErrors({});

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
                        clearFieldError={clearFieldError}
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
                        clearFieldError={clearFieldError}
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
                        clearFieldError={clearFieldError}
                    />
                )}
            </div>
            <PasswordVerifyModal
                key={verifyModalKey}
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

                {/* {!verifySuccess && (
                    <ResponseFailed title={t("failed")}>{verifyMessage}</ResponseFailed>
                )} */}

                {!verifySuccess && (
                    <ResponseFailed title={t("failed")}>
                        {/* {!verified ? error : verifyMessage} */}
                        {codeMessage && <div>{codeMessage}</div>}
                        {verifyMessage && <div>{verifyMessage}</div>}
                    </ResponseFailed>
                )}
            </ResponseModal>
        </>
    )
}
