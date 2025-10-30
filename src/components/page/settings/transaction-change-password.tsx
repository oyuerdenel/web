"use client";

import { resettxPassword } from "@/actions/settings";
import { Input } from "@/components/atom";
import { processResponse } from "@/lib/utils";
import { TransactionChangePasswordData, TransactionChangePasswordSchema } from "@/types/settings";
import { Button } from "@heroui/react";
import React, { useState } from "react";
import { TbEyeCheck, TbEyeOff } from "react-icons/tb";
import { useTranslations } from "next-intl";
import ResponseModal, { ResponseFailed, ResponseSuccess } from "@/components/modal/response";

export default function TransactionChangePassword() {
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
            <div className="p-6 border-1 border-content3 mr-xl flex flex-col gap-2 max-w-[40rem]">
                <p className="mb-2 text-sm">{t("description")}</p>
                <Input
                    isRequired
                    name="currentTransactionPassword"
                    label={t("current_password")}
                    type={isVisibleOne ? "text" : "password"}
                    onChange={handleChange}
                    autoComplete="off"
                    value={formData.currentTransactionPassword}
                    endContent={
                        <button
                            className="focus:outline-none"
                            type="button"
                            onClick={toggleVisibilityOne}
                        >
                            {isVisibleOne ? (
                                <TbEyeOff className="text-xl text-default-400 pointer-events-none" />
                            ) : (
                                <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />
                            )}
                        </button>
                    }
                    isInvalid={!!getError('formData', 'currentTransactionPassword', errors)}
                />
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
                <Button
                    color="primary"
                    onPress={handleOnPress}
                >
                    {t("save")}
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
                    <ResponseFailed title={t("failed")}>{error}</ResponseFailed>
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