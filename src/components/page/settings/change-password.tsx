"use client";

import React, { useState } from "react";
import { Input } from "@/components/atom";
import { Button } from "@heroui/react";
import { useTranslations } from "next-intl";
import { TbEyeCheck, TbEyeOff } from "react-icons/tb";
import Alert from "@/components/molecules/alert";
import ResponseModal, {
    ResponseFailed,
    ResponseSuccess,
} from "@/components/modal/response";

import { SettingsFormSchema } from "@/types/settings";
import { resPassword } from "@/actions/settings";
import { processResponse } from "@/lib/utils";
import { ZodIssue } from "zod";

type FormData = {
    password: string;
    newPassword: string;
    repeatPassword: string;
};

export default function ChangePassword() {
    const t = useTranslations("settings");

    const [formData, setFormData] = useState<FormData>({
        password: "",
        newPassword: "",
        repeatPassword: "",
    });

    const [errors, setErrors] = useState<ZodIssue[]>([]);
    const [visible, setVisible] = useState([false, false, false]);

    const [modal, setModal] = useState({
        open: false,
        success: false,
        message: "",
    });

    const toggleVisibility = (index: number) =>
        setVisible(v => v.map((x, i) => (i === index ? !x : x)));

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;

        setFormData(prev => ({ ...prev, [name]: value }));
        setErrors(prev => prev.filter(err => err.path[1] !== name));
    };

    const submit = async () => {
        const parsed = SettingsFormSchema.safeParse({ formData });

        if (!parsed.success) {
            setErrors(parsed.error.issues);
            return;
        }

        try {
            const resp = await resPassword(formData.password, formData.newPassword);
            const result = processResponse(resp);

            setModal({
                open: true,
                success: result.success,
                message: result.message ?? "",
            });
        } catch (e) {
            setModal({
                open: true,
                success: false,
                message: e instanceof Error ? e.message : String(e),
            });
        }
    };
    const resetForm = () => {
        setFormData({
            password: "",
            newPassword: "",
            repeatPassword: "",
        });
        setErrors([]);
        setVisible([false, false, false]);
    };

    const getError = (field: keyof FormData) =>
        errors.find(e => e.path[1] === field)?.message;

    return (
        <>
            <div className="p-6 border-1 border-content3 flex flex-col gap-3 max-w-[40rem]">
                <Alert>{t("description")}</Alert>

                {(["password", "newPassword", "repeatPassword"] as const).map(
                    (field, i) => (
                        <Input
                            key={field}
                            isRequired
                            name={field}
                            label={t(field === "password"
                                ? "transaction-password"
                                : field === "newPassword"
                                    ? "new-password"
                                    : "repeat-new-password")}
                            value={formData[field]}
                            type={visible[i] ? "text" : "password"}
                            onChange={handleChange}
                            isInvalid={!!getError(field)}
                            errorMessage={getError(field)}
                            endContent={
                                <button type="button" onClick={() => toggleVisibility(i)}>
                                    {visible[i] ? <TbEyeOff className="text-xl text-default-400 pointer-events-none" /> : <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />}
                                </button>
                            }
                        />
                    )
                )}

                <Button color="primary" onPress={submit}>
                    {t("save")}
                </Button>
            </div>

            <ResponseModal
                size="sm"
                isOpen={modal.open}
                success={modal.success}
                onClose={() => {
                    setModal({ open: false, success: false, message: "" });

                    if (modal.success) {
                        resetForm();
                    }
                }}
                backdrop="blur"
                isDismissable={false}
                hideCloseButton
            >
                {modal.success ? (
                    <ResponseSuccess title={t("success")}>
                        {modal.message}
                    </ResponseSuccess>
                ) : (
                    <ResponseFailed title={t("save")}>
                        {modal.message}
                    </ResponseFailed>
                )}
            </ResponseModal>
        </>
    );
}