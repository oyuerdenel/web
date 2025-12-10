"use client";

import { resettxPassword, verificationSendCode } from "@/actions/settings";
import { Input } from "@/components/atom";
import { processResponse } from "@/lib/utils";
import { TransactionChangePasswordData, TransactionChangePasswordSchema } from "@/types/settings";
import { Button, Tab, Tabs } from "@heroui/react";
import React, { useEffect, useState } from "react";
import { TbEyeCheck, TbEyeOff } from "react-icons/tb";
import { useTranslations } from "next-intl";
import ResponseModal, { ResponseFailed, ResponseSuccess } from "@/components/modal/response";
import TwoFactAuth from "@/components/molecules/two-fact-auth";
import PasswordChange from "@/components/molecules/password-change";
import { BogdResponse } from "@/types";
import { getSession } from "next-auth/react";

export default function TransferChangePassword() {

    const [errors, setErrors] = useState<ZodError[] | undefined>(undefined);
    const [error, setError] = useState(undefined as string | undefined);
    const [success, setSuccess] = useState(false);
    const [message, setMessage] = useState(undefined as string | undefined);
    const [isOpenResultModal, setIsOpenResultModal] = useState(false);
    const [confirmPassword, setConfirmPassword] = useState(false)
    const [isOpen, setIsOpen] = useState(false);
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

    const [sixDigitCode, setSixDigitCode] = useState("");
    const [twoFaKey, setTwoFaKey] = useState(0);
    const [phone, setPhone] = useState("");
    const [vId, setVId] = useState("");
    const [vCode, setVCode] = useState("");

    useEffect(() => {

        getSession().then(session => {
            if (session?.user) {
                setPhone(session.user.mobile);
            }
        });
    }, [])


    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const updated = { ...prev, [name]: value };

            if (updated.newTransactionPassword === updated.repeatTransactionPassword) {
                setConfirmPassword(false);
            }
            return updated;
        });
        const isFieldValid = name in TransactionChangePasswordSchema.shape.formData.shape;

        if (isFieldValid) {
            setErrors(prevErrors =>
                removeError(name as keyof TransactionChangePasswordData["formData"], value, prevErrors)
            );
        }
    };
    const handleOnPress = () => {
        const parse = TransactionChangePasswordSchema.safeParse({
            formData: {
                ...formData,
            }
        });
        if (!parse.success) {
            setErrors(parse.error.errors as ZodError[])
        }
        else {
            formData.newTransactionPassword === formData.repeatTransactionPassword ?
                (resettxPassword(formData.currentTransactionPassword, formData.newTransactionPassword)
                    .then(resp => {
                        const passwordResponse = processResponse(resp)
                        setMessage(passwordResponse.message);
                        setSuccess(passwordResponse.success);
                        // setIsOpenResultModal(true);
                        setIsOpen(true)

                    })
                    .catch(e => {
                        if (e instanceof Error) {
                            setError(e.message);
                        } else if (!!e) {
                            setError(e as string);
                        }
                    })
                ) : (
                    setConfirmPassword(true)
                )
        }
    }

    const handleSixDigitSubmit = () => {
        if (sixDigitCode.length !== 6) {
            setError("6 оронтой тоо оруулна уу");
            return;
        }
        setError("");
        if (step === 1) {
            setOldCode(sixDigitCode);
            setSixDigitCode("");
            setStep(2);
            return;
        }

        if (step === 2) {
            setNewCode(sixDigitCode);
            setSixDigitCode("");
            setStep(3);
            return;
        }

        if (step === 3) {
            if (sixDigitCode !== newCode) {
                setError("Шинэ нууц үг хоорондоо таарахгүй байна");
                setSixDigitCode("");
                setStep(2);
                setTwoFaKey(k => k + 1);
                return;
            }
            console.log("Хуучин:", oldCode);
            console.log("Шинэ:", newCode);

            setRepeatCode(sixDigitCode);

            verificationSendCode("TX_PWD", "PHONE", phone)
                .then(resp => {
                    const verifyResponse = processResponse(resp) as BogdResponse<any>
                    console.log("data", verifyResponse);
                    console.log("dataresp", resp);
                    // setVId(verifyResponse.data.v_id);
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

            // setSuccess(true);
            // setMessage("Гүйлгээний нууц үг амжилттай солигдлоо");
            // setIsOpen(true);

            // RESET
            setSixDigitCode("");
            setOldCode("");
            setNewCode("");
            setRepeatCode("");
            setStep(1);
            setTwoFaKey(k => k + 1);
        }
    };
    const resultModal = () => {
        setIsOpen(false);
        setConfirmPassword(false);
        setFormData({
            currentTransactionPassword: '',
            newTransactionPassword: '',
            repeatTransactionPassword: ''
        });
    }
    return (
        <>
            <div className="px-4 pt-2 border-1 border-content3 mr-xl  flex flex-col gap-2 max-w-[40rem]">
                <Tabs key="sm" aria-label="change password" size="sm">
                    <Tab key="sixNumber" title="6 оронтой тоо" >
                        <p className="pb-2">
                            {step === 1 && "Хуучин гүйлгээний нууц үгээ оруулна уу"}
                            {step === 2 && "Шинэ гүйлгээний нууц үг оруулна уу"}
                            {step === 3 && "Шинэ нууц үгээ давтан оруулна уу"}
                        </p>
                        <div className="flex flex-row gap-4">
                            <TwoFactAuth
                                key={twoFaKey}
                                value={sixDigitCode}
                                onChange={setSixDigitCode}
                            />
                            {error}
                            <Button color="primary" onPress={handleSixDigitSubmit}>
                                {t("save")}
                            </Button>
                        </div>
                        {/* <div className="flex flex-row gap-4">
                            <TwoFactAuth
                                key={twoFaKey}
                                value={sixDigitCode}
                                onChange={(val) => {
                                    setSixDigitCode(val)
                                }}
                            />
                            <input
                                type="hidden"
                                name="password"
                                value={sixDigitCode}

                            />
                            <Button
                                color="primary"
                                onPress={showTitle ? handleSixCodeOnPress : handleRepeatOnPress}
                            >
                                {t("save")}
                            </Button>
                        </div> */}
                    </Tab>
                    <Tab key="fourNumber" title="4 оронтой тоо" >
                        {/* <p className="pb-2">Шинэ гүйлгээний нууц үг оруулна уу</p> */}
                        <div className="flex flex-row gap-4">
                            <PasswordChange value={fourDigitCode} onChange={(val) => { setFourDigitCode(val) }} />
                            <Button
                                color="primary"
                            // onPress={handleOnPress}
                            >
                                {t("save")}
                            </Button>
                        </div>
                    </Tab>
                    <Tab key="text" title="Үсэг, тэмдэгт, тоо" >
                        <div className="flex flex-col gap-2 ">
                            {/* <p>Үсэг тоо тэмдэгтээс бүрдсэн...</p> */}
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

                        </div>
                    </Tab>
                </Tabs>
            </div>
            {/* <ResponseModal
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
                            <div className="flex flex-row gap-4">
                            <TwoFactAuth
                                value={vCode}
                                onChange={vCode => setVCode(vCode)}
                            />
                           
                            <Button color="primary" onPress={handleSixDigitSubmit}>
                                {t("verify")}
                            </Button>
                        </div>

                        </div>
                    </ResponseSuccess>
                )}
                {!success && (
                    <ResponseFailed title={t("save")}>{error}</ResponseFailed>
                )}
                    
            </ResponseModal> */}
            <ResponseModal
                size="sm"
                isOpen={isOpen}
                success={success}
                onClose={resultModal}
                backdrop={"blur"}
                isDismissable={false}
                hideCloseButton={true}
            >
                {success ? (
                    <ResponseSuccess title={t("success")}>
                        <div className="flex flex-col gap-4">
                            <p>{message}</p>
                            <TwoFactAuth
                                value={vCode}
                                onChange={v => setVCode(v)}
                            />
                            <div className="flex flex-row justify-end gap-3 mt-2">
                                <Button
                                    color="default"
                                    variant="bordered"
                                    onPress={() => {
                                        setVCode("");
                                        setIsOpen(false);
                                    }}
                                >
                                    {t("back")}
                                </Button>
                                <Button
                                    color="primary"
                                    onPress={handleSixDigitSubmit}
                                >
                                    {t("verify")}
                                </Button>

                            </div>
                        </div>
                    </ResponseSuccess>
                ) : (
                    <ResponseFailed title={t("save")}>
                        {error}
                    </ResponseFailed>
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