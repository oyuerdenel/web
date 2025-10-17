"use client";

import { forgottxPassword } from "@/actions/settings";
import { Input } from "@/components/atom";
import SubtitledData from "@/components/atom/subtitle-data";
import { processResponse } from "@/lib/utils";
import { RecoverPasswordData, RecoverPasswordSchema } from "@/types/settings";
import { Button } from "@heroui/react";
import { getSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { TbEyeCheck, TbEyeOff } from "react-icons/tb";
import Alert from "@/components/molecules/alert";

export default function RecoverPassword() {
    const [errors, setErrors] = useState<ZodError[] | undefined>(undefined);
    const [message, setMessage] = useState(undefined as string | undefined);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState(undefined as string | undefined);
    const t = useTranslations("transfer");
    const inputStyle = { container: "border rounded-md border-default py-xs px-md flex-1 w-full" };
    const [formData, setFormData] = useState({
        loginPassword: '',
        emailAddress: ''

    });
    const [isVisible, setIsVisible] = React.useState(false);
    const toggleVisibility = () => setIsVisible(!isVisible);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        const isFieldValid = name in RecoverPasswordSchema.shape.formData.shape;

        if (isFieldValid) {
            setErrors(prevErrors =>
                removeError(name as keyof RecoverPasswordData["formData"], value, prevErrors)
            );
        }
    }
    const handleOnPress = () => {
        const parse = RecoverPasswordSchema.safeParse({
            formData: {
                ...formData,
            }
        });
        if (!parse.success) {
            setErrors(parse.error.errors as ZodError[])
        }
        else {
            forgottxPassword(formData.loginPassword, formData.emailAddress)
                .then(resp => {
                    const passwordResponse = processResponse(resp);
                    setMessage(passwordResponse.message);
                    setSuccess(passwordResponse.success);

                })
                .catch(e => {
                    if (e instanceof Error) {
                        setError(e.message);
                    } else if (!!e) {
                        setError(e as string);
                    }
                })
        }
    }
    useEffect(() => {
        getSession().then(session => {
            if (session?.user) {
                const { email, } = session.user;
                setFormData((prev) => ({
                    ...prev,
                    ...(email && { emailAddress: email }),
                }));
            }
        });
    }, []);
    return (
        <>
            <div className="p-6 border-1 border-content3 mr-xl flex flex-col gap-2">
                <Input
                    isRequired
                    name="loginPassword"
                    label="Нэвтрэх нууц үг"
                    type={isVisible ? "text" : "password"}
                    placeholder=" "
                    onChange={handleChange}
                    autoComplete="off"
                    value={formData.loginPassword}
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
                    isInvalid={!!getError('formData', 'loginPassword', errors)}
                    errorMessage={
                        getError('formData', 'loginPassword', errors)
                            ? "Нэвтрэх нууц үг оруулах"
                            : undefined
                    }
                />
                <SubtitledData reversed classNames={inputStyle} subtitle="Имэйл хаяг">{formData.emailAddress}</SubtitledData>
                <input type="hidden" name="sendersEmail" value={formData.emailAddress} />
                <Button
                    className="flex-1 p-3"
                    color="primary"
                    onPress={handleOnPress}
                >
                    Хадгалах
                </Button>
                {success &&
                    <Alert title={t("note").toUpperCase()}>
                        {message}
                    </Alert>
                }
            </div>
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
    name: keyof RecoverPasswordData["formData"],
    value: any,
    errors?: ZodError[]
): ZodError[] | undefined {
    const fieldSchema = RecoverPasswordSchema.shape.formData.shape[name];

    const isValid = fieldSchema.safeParse(value).success;

    if (!isValid) return errors;

    return errors?.filter(
        (error) => !(error.path[0] === "formData" && error.path[1] === name)
    );
}