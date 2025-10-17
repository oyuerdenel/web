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
    const t = useTranslations("transfer");
    const [formData, setFormData] = useState({
        currentTransactionPassword: '',
        newTransactionPassword: '',
        repeatTransactionPassword: ''

    });
    const [isVisible, setIsVisible] = React.useState(false);
    const toggleVisibility = () => setIsVisible(!isVisible);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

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
            <div className="p-6 border-1 border-content3 mr-xl flex flex-col gap-2">
                <p className="text-primary-500 mb-2 text-sm">Нууц үг нь том жижиг латин үсэг, араб тоо, тэмдэгтээс бүрдсэн 8-20 хүртэлх урттай байх хэрэгтэй.</p>
                <Input
                    isRequired
                    name="currentTransactionPassword"
                    label="Одоогийн гүйлгээний нууц үг"
                    type={isVisible ? "text" : "password"}
                    placeholder=" "
                    onChange={handleChange}
                    autoComplete="off"
                    value={formData.currentTransactionPassword}
                    endContent={
                        <button
                            className="focus:outline-none"
                            type="button"
                            onClick={toggleVisibility}
                        >
                            {isVisible ? (
                                <TbEyeOff className="text-xl text-default-400 pointer-events-none" />
                            ) : (
                                <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />
                            )}
                        </button>
                    }
                    isInvalid={!!getError('formData', 'currentTransactionPassword', errors)}
                    errorMessage={
                        getError('formData', 'currentTransactionPassword', errors)
                            ? "Одоогийн гүйлгээний нууц үг оруулах"
                            : undefined
                    }
                />
                <Input
                    isRequired
                    name="newTransactionPassword"
                    label="Шинэ гүйлгээний нууц үг"
                    type={isVisible ? "text" : "password"}
                    placeholder=" "
                    onChange={handleChange}
                    autoComplete="off"
                    value={formData.newTransactionPassword}
                    endContent={
                        <button
                            className="focus:outline-none"
                            type="button"
                            onClick={toggleVisibility}
                        >
                            {isVisible ? (
                                <TbEyeOff className="text-xl text-default-400 pointer-events-none" />
                            ) : (
                                <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />
                            )}
                        </button>
                    }
                    isInvalid={!!getError('formData', 'newTransactionPassword', errors)}
                    errorMessage={
                        getError('formData', 'newTransactionPassword', errors)
                            ? "Шинэ гүйлгээний нууц үг оруулах"
                            : undefined
                    }
                />
                <Input
                    isRequired
                    name="repeatTransactionPassword"
                    label="Шинэ гүйлгээний нууц үг давтах"
                    type={isVisible ? "text" : "password"}
                    placeholder=" "
                    onChange={handleChange}
                    autoComplete="off"
                    value={formData.repeatTransactionPassword}
                    endContent={
                        <button
                            className="focus:outline-none"
                            type="button"
                            onClick={toggleVisibility}
                        >
                            {isVisible ? (
                                <TbEyeOff className="text-xl text-default-400 pointer-events-none" />
                            ) : (
                                <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />
                            )}
                        </button>
                    }
                    isInvalid={!!getError('formData', 'repeatTransactionPassword', errors)}
                    errorMessage={
                        getError('formData', 'repeatTransactionPassword', errors)
                            ? "Шинэ гүйлгээний нууц үг давтах"
                            : undefined
                    }
                />
                {confirmPassword &&
                    <p className="text-red-500 text-xs">Шинэ нууц үг болон давтсан нууц үг ижил байх ёстой!</p>
                }
                <Button
                    color="primary"
                    onPress={handleOnPress}
                >
                    Хадгалах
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
    return errors.find((error) =>
        JSON.stringify(error.path) === JSON.stringify([name, subName])
    )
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