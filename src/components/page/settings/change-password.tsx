"use client";

import { Input } from "@/components/atom";
import { SettingsFormData, SettingsFormSchema } from "@/types/settings";
import { Button } from "@heroui/react";
import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { TbEyeCheck, TbEyeOff } from "react-icons/tb";
import { BogdResponse } from "@/types";
import { resPassword } from "@/actions/settings";
import { processResponse } from "@/lib/utils";
import ResponseModal, { ResponseFailed, ResponseSuccess } from "@/components/modal/response";
import z from 'zod';


const initialState: BogdResponse<any> = {
    error: null,
    data: null
};
export default function ChangePassword() {

    const [errors, setErrors] = useState<ZodError[] | undefined>(undefined);
    const [message, setMessage] = useState(undefined as string | undefined);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState(undefined as string | undefined)
    const [isOpen, setIsOpen] = useState(false);
    const [confirmPassword, setConfirmPassword] = useState(false)
    const t = useTranslations("settings");


    const [isVisibleOne, setIsVisibleOne] = React.useState(false);
    const [isVisibleTwo, setIsVisibleTwo] = React.useState(false);
    const [isVisibleThree, setIsVisibleThree] = React.useState(false);
    const toggleVisibilityOne = () => setIsVisibleOne(!isVisibleOne);
    const toggleVisibilityTwo = () => setIsVisibleTwo(!isVisibleTwo);
    const toggleVisibilityThree = () => setIsVisibleThree(!isVisibleThree);

    const [formData, setFormData] = useState({
        password: '',
        newPassword: '',
        repeatPassword: ''

    });


    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;

        setFormData(prev => {
            const updated = { ...prev, [name]: value };

            if (updated.newPassword === updated.repeatPassword) {
                setConfirmPassword(false);
            }
            return updated;
        });

        const isFieldValid = name in SettingsFormSchema.shape.formData.shape;

        if (isFieldValid) {
            setErrors(prevErrors =>
                removeError(name as keyof SettingsFormData["formData"], value, prevErrors)
            );
        }
    };
    const handleOnPress = () => {
        const parse = SettingsFormSchema.safeParse({
            formData: {
                ...formData,
            }
        });
        if (!parse.success) {
            setErrors(parse.error.errors as ZodError[])
        }
        else {
            formData.newPassword === formData.repeatPassword ?
                (resPassword(formData.password, formData.newPassword)
                    .then(resp => {
                        const resetPassResp = processResponse(resp)
                        setMessage(resetPassResp.message);
                        setSuccess(resetPassResp.success);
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
            password: '',
            newPassword: '',
            repeatPassword: ''

        });
    }
    return (
        <>
            <div className="p-6 border-1 border-content3 mr-xl  flex flex-col gap-2 max-w-[40rem]">
                <p className="mb-2 text-sm">{t("description")}</p>
                <Input
                    isRequired
                    name="password"
                    label={t("transaction-password")}
                    onChange={handleChange}
                    type={isVisibleOne ? "text" : "password"}
                    value={formData.password}
                    autoComplete="off"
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
                    isInvalid={!!getError('formData', 'password', errors)}
                />

                <Input
                    isRequired
                    name="newPassword"
                    label={t("new-password")}
                    type={isVisibleTwo ? "text" : "password"}
                    onChange={handleChange}
                    value={formData.newPassword}
                    autoComplete="off"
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
                    isInvalid={!!getError('formData', 'newPassword', errors)}
                />
                <Input
                    isRequired
                    name="repeatPassword"
                    label={t("repeat-new-password")}
                    type={isVisibleThree ? "text" : "password"}
                    onChange={handleChange}
                    value={formData.repeatPassword}
                    autoComplete="off"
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
                    isInvalid={!!getError('formData', 'repeatPassword', errors)}
                />
                {confirmPassword &&
                    <p className="text-red-500 text-xs">{t("repead-pass-verify")}</p>
                }

                <p className="text-red-500 text-sm">{!success && error}</p>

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
    return errors.find((error) =>
        JSON.stringify(error.path) === JSON.stringify([name, subName])
    )
}
function removeError(
    name: keyof SettingsFormData["formData"],
    value: any,
    errors?: ZodError[]
): ZodError[] | undefined {
    const fieldSchema = SettingsFormSchema.shape.formData.shape[name];

    const isValid = fieldSchema.safeParse(value).success;

    if (!isValid) return errors;

    return errors?.filter(
        (error) => !(error.path[0] === "formData" && error.path[1] === name)
    );
}