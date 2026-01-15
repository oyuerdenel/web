"use client";

import { resettxPassword, settingsMethod, verificationSendCode, verificationVerify } from "@/actions/settings";
import { Input } from "@/components/atom";
import { processResponse } from "@/lib/utils";
import { TransactionChangePasswordData, TransactionChangePasswordSchema } from "@/types/settings";
import { Button, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger, Select, SelectItem, Tab, Tabs } from "@heroui/react";
import React, { useEffect, useState } from "react";
import { TbEyeCheck, TbEyeOff } from "react-icons/tb";
import { useTranslations } from "next-intl";
import ResponseModal, { ResponseFailed, ResponseSuccess } from "@/components/modal/response";
import TwoFactAuth from "@/components/molecules/two-fact-auth";
import PasswordChange from "@/components/molecules/password-change";
import { getSession } from "next-auth/react";
import { set } from "lodash";
import SixDigitPasswordSection from "./sixDigitPasswordSection";
import FourDigitPasswordSection from "./fourDigitPasswordSection";
import TextPasswordSection from "./textPasswordSection";
import PasswordVerifyModal from "@/components/organism/password-verify-modal";
import Separator from "@/components/atom/separator";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function TransferChangePassword() {

    const [errors, setErrors] = useState<ZodError[] | undefined>(undefined);
    const [error, setError] = useState(undefined as string | undefined);
    const [success, setSuccess] = useState(false);
    const [message, setMessage] = useState(undefined as string | undefined);
    const [isOpenResultModal, setIsOpenResultModal] = useState(false);
    const [confirmPassword, setConfirmPassword] = useState(false)
    const [isOpen, setIsOpen] = useState(false);
    // const [isOpenModal, setIsOpenModal] = useState(false);
    const t = useTranslations("settings");
    const [formData, setFormData] = useState({
        currentTransactionPassword: '',
        newTransactionPassword: '',
        repeatTransactionPassword: ''
    });
    const [isVisibleOne, setIsVisibleOne] = React.useState(false);
    const [isVisibleTwo, setIsVisibleTwo] = React.useState(false);
    const [isVisibleThree, setIsVisibleThree] = React.useState(false);
    const toggleVisibilityOne = () => setIsVisibleOne(!isVisibleOne);
    const toggleVisibilityTwo = () => setIsVisibleTwo(!isVisibleTwo);
    const toggleVisibilityThree = () => setIsVisibleThree(!isVisibleThree);


    const [fourDigitCode, setFourDigitCode] = useState("");

    const [step, setStep] = useState<1 | 2 | 3>(1);

    const [oldCode, setOldCode] = useState("");
    const [newCode, setNewCode] = useState("");
    const [repeatCode, setRepeatCode] = useState("");

    // const [sixDigitCode, setSixDigitCode] = useState("");
    const [twoFaKey, setTwoFaKey] = useState(0);
    const [phone, setPhone] = useState("");
    const [vId, setVId] = useState("");
    // const [vCode, setVCode] = useState("");
    const [verifyMessage, setVerifyMessage] = useState<string | undefined>();
    const [verifySuccess, setVerifySuccess] = useState(false);
    const [method, setMethod] = useState<string | undefined>("");
    const [txnpwdMethod, setTxnpwdMethod] = useState("");
    const [resetKey, setResetKey] = useState(0);
    const { data: session, update } = useSession();
    const router = useRouter();


    const [passwordType, setPasswordType] = useState<"sixNumber" | "fourNumber" | "text">("sixNumber");

    const passwordOptions = [
        { key: "sixNumber", label: "6 оронтой нууц үг /тоо/" },
        { key: "fourNumber", label: "4 оронтой нууц үг /тоо/" },
        { key: "text", label: "Үсэг, тэмдэгт, тооноос бүрдсэн нууц үг" },
    ] as const;

    useEffect(() => {
        getSession().then(session => {
            if (session) {
                setPhone(session.user.mobile);
                setMethod(session.txpwd_method);
                console.log("session user method", session.txpwd_method);
            }
        });
    }, [])

    // const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    //     const { name, value } = e.target;
    //     setFormData(prev => {
    //         const updated = { ...prev, [name]: value };

    //         if (updated.newTransactionPassword === updated.repeatTransactionPassword) {
    //             setConfirmPassword(false);
    //         }
    //         return updated;
    //     });
    //     const isFieldValid = name in TransactionChangePasswordSchema.shape.formData.shape;

    //     if (isFieldValid) {
    //         setErrors(prevErrors =>
    //             removeError(name as keyof TransactionChangePasswordData["formData"], value, prevErrors)
    //         );
    //     }
    // };
    // const handleOnPress = () => {
    //     const parse = TransactionChangePasswordSchema.safeParse({
    //         formData: {
    //             ...formData,
    //         }
    //     });
    //     if (!parse.success) {
    //         setErrors(parse.error.errors as ZodError[])
    //     }
    //     else {
    //         formData.newTransactionPassword === formData.repeatTransactionPassword ?
    //             (resettxPassword(formData.currentTransactionPassword, formData.newTransactionPassword)
    //                 .then(resp => {
    //                     const passwordResponse = processResponse(resp)
    //                     setMessage(passwordResponse.message);
    //                     setSuccess(passwordResponse.success);
    //                     // setIsOpenResultModal(true);
    //                     setIsOpen(true)

    //                 })
    //                 .catch(e => {
    //                     if (e instanceof Error) {
    //                         setError(e.message);
    //                     } else if (!!e) {
    //                         setError(e as string);
    //                     }
    //                 })
    //             ) : (
    //                 setConfirmPassword(true)
    //             )
    //     }
    // }

    const handleSixDigitSubmit = () => {
        if (newCode !== repeatCode) {
            setError("Шинэ нууц үг хоорондоо таарахгүй байна");
        }
        else {
            verificationSendCode("TX_PWD", "PHONE", phone)
                .then(resp => {
                    const verifyData = resp.data;
                    setVId(verifyData.v_id);
                    console.log("VVVVVVVVVVV", verifyData.v_id);
                    setMessage(resp.message);

                    setSuccess(true);
                    setIsOpen(true)
                })
                .catch(e => {
                    if (e instanceof Error) {
                        setError(e.message);
                    } else if (!!e) {
                        setError(e as string);
                    }
                })

        }

    };

    // const handleVerifySubmit = async (vCodeFromModal: string) => {
    //     if (!vId) return;
    //      try {
    //           const rsp = await verificationVerify(vId, vCodeFromModal);
    //           const response = processResponse(rsp) as any;
    //           if (response.verified) {
    //             console.log("ajillaj baina")
    //             setIsOpenResultModal(true)
    //               settingsMethod("6_DIGIT_CODE", oldCode, newCode)
    //                   .then(resp => {
    //                         console.log("settingsMethod response:", resp);
    //                         console.log("oldCode:", oldCode);
    //                         console.log("newCode:", newCode);
    //                         console.log("mess:", resp.message);
    //                       setVerifyMessage(resp.message);

    //                       setVerifySuccess(true);
    //                       setIsOpenResultModal(true);
    //                     })
    //                     .catch(e => {
    //                         if (e instanceof Error) {
    //                             setError(e.message);
    //                         }   
    //                         else if (!!e) {
    //                             setError(e as string);
    //                         }   
    //                     })
    //             } 
    //         }
    //     catch (e) {
    //         if (e instanceof Error) {
    //             setError(e.message);
    //         } else if (e) {
    //             setError(e as string);
    //         }
    //     }
    // };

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

            console.log("ajillaj baina niit", methodToSend);

            const resp = await settingsMethod(methodToSend, oldCode, newCode);

            await update({
                txpwd_method: methodToSend,
            });
            setIsOpen(false);
            setVerifyMessage(resp.message);
            setVerifySuccess(true);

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
                        error={error}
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
                        error={error}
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
                        error={error}
                        method={method}
                        key={resetKey}
                        onSubmit={handleSixDigitSubmit}
                    />
                )}
                {/* 
               
                        <div className="flex flex-col gap-2 ">
                            <p>Үсэг тоо тэмдэгтээс бүрдсэн...</p>
                            <Input
                                isRequired
                                name="newTransactionPassword"
                                label={t("new-transaction-pass")}
                                type={isVisibleTwo ? "text" : "password"}
                                onChange={handleChange}
                                autoComplete="off"
                                value={formData.newTransactionPassword}
                                endContent={
                                    <button
                                        className="focus:outline-none"
                                        type="button"
                                        onClick={toggleVisibilityTwo}
                                    >
                                        {isVisibleTwo ? (
                                            <TbEyeOff className="text-xl text-default-400 pointer-events-none" />
                                        ) : (
                                            <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />
                                        )}
                                    </button>
                                }
                                isInvalid={!!getError('formData', 'newTransactionPassword', errors)}
                            />
                            <Input
                                isRequired
                                name="repeatTransactionPassword"
                                label={t("repeat_transaction_pass")}
                                type={isVisibleThree ? "text" : "password"}
                                onChange={handleChange}
                                autoComplete="off"
                                value={formData.repeatTransactionPassword}
                                endContent={
                                    <button
                                        className="focus:outline-none"
                                        type="button"
                                        onClick={toggleVisibilityThree}
                                    >
                                        {isVisibleThree ? (
                                            <TbEyeOff className="text-xl text-default-400 pointer-events-none" />
                                        ) : (
                                            <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />
                                        )}
                                    </button>
                                }
                                isInvalid={!!getError('formData', 'repeatTransactionPassword', errors)}
                            />
                            {confirmPassword &&
                                <p className="text-red-500 text-xs">{t("repead-pass-verify")}</p>
                            }
                            <p className="text-red-500 text-xs">{!success && error}</p>

                            <div className="items-start">
                                <Button color="primary" onPress={handleOnPress}> {t("save")} </Button>
                            </div>

                        </div> */}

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
                    <ResponseFailed title={t("save")}>{error}</ResponseFailed>
                )}
            </ResponseModal>
        </>
    )
}
type ZodError = {
    code: string;
    minimum: number;
    type: string;
    inclusive: boolean;
    exact: boolean;
    message: string;
    path: string[];
};

function getError(name: string, subName: string, errors: ZodError[] | undefined) {
    if (!errors) return;
    return errors?.find((error) =>
        JSON.stringify(error.path) === JSON.stringify([name, subName]))
}
function removeError(
    name: keyof TransactionChangePasswordData["formData"],
    value: any,
    errors?: ZodError[]
): ZodError[] | undefined {
    const fieldSchema = TransactionChangePasswordSchema.shape.formData.shape[name];
    const isValid = fieldSchema.safeParse(value).success;
    if (!isValid) return errors;
    return errors?.filter(
        (error) => !(error.path[0] === "formData" && error.path[1] === name)
    );
}