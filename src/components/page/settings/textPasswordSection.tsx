"use client";
import React, { useState } from "react";
import { Button, Input } from "@heroui/react";
import TwoFactAuth from "@/components/molecules/two-fact-auth";
import { TbEyeCheck, TbEyeOff } from "react-icons/tb";
import { useTranslations } from "next-intl";
import NumberInput from "@/components/molecules/number-input";

type Props = {
    oldCode: string;
    newCode: string;
    repeatCode: string;
    setOldCode: (v: string) => void;
    setNewCode: (v: string) => void;
    setRepeatCode: (v: string) => void;
    errors?: Record<string, string>;
    method?: string;
    closeBack?: boolean;
    onSubmit: () => void;
    clearFieldError?: (field: "oldCode" | "newCode" | "repeatCode") => void;
};

export default function TextPasswordSection({
    oldCode,
    newCode,
    repeatCode,
    setOldCode,
    setNewCode,
    setRepeatCode,
    errors,
    method,
    onSubmit,
    clearFieldError
}: Props) {
    const [showOld, setShowOld] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showRepeat, setShowRepeat] = useState(false);
    const t = useTranslations("settings");

    return (
        <div className="flex flex-col gap-4">
            <div>
                <p className="pb-2">{t("transaction-old-password")}</p>
                {method === "ALPHANUMERIC" ? (
                    <Input
                        isRequired
                        size="sm"
                        name="oldPassword"
                        label="Хуучин нууц үг"
                        className="w-[28rem]"
                        type={showOld ? "text" : "password"}
                        value={oldCode}
                        onChange={(e) => {
                            setOldCode(e.target.value);
                            clearFieldError?.("oldCode");
                        }}
                        isInvalid={!!errors?.oldCode}
                        endContent={
                            <button type="button" onClick={() => setShowOld(!showOld)}>
                                {showOld ? <TbEyeOff className="text-xl text-default-400 pointer-events-none" /> : <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />}
                            </button>
                        }
                    />
                ) : (
                    <div className="flex items-center gap-2">
                        <NumberInput
                            type={showOld ? "text" : "password"}
                            value={oldCode}
                            onChange={(val) => {
                                setOldCode(val);
                                clearFieldError?.("oldCode");
                            }}
                            length={method === "4_DIGIT_CODE" ? 4 : 6}
                            isInvalid={!!errors?.oldCode}
                        />
                        <button type="button" onClick={() => setShowOld(!showOld)}>
                            {showOld ? <TbEyeOff className="text-xl text-default-400 pointer-events-none" /> : <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />}
                        </button>
                    </div>
                )}
                {errors?.oldCode && (
                    <p className="text-sm text-red-500">{errors.oldCode}</p>
                )}

            </div>

            <div className="flex items-center gap-2">
                <Input
                    isRequired
                    name="newTransactionPassword"
                    label={t("new-transaction-pass")}
                    className="w-[28rem]"
                    type={showNew ? "text" : "password"}
                    onChange={(e) => {
                        setNewCode(e.target.value);
                        clearFieldError?.("newCode");
                    }}
                    autoComplete="off"
                    value={newCode}
                    size="sm"
                    isInvalid={!!errors?.newCode}
                    endContent={
                        <button type="button" onClick={() => setShowNew(!showNew)}>
                            {showNew ? <TbEyeOff className="text-xl text-default-400 pointer-events-none" /> : <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />}
                        </button>
                    }
                />

            </div>
            {errors?.newCode && (
                <p className="text-sm text-red-500">{errors.newCode}</p>
            )}

            <div className="flex items-center gap-2">
                <Input
                    isRequired
                    name="repeatTransactionPassword"
                    label={t("repeat_transaction_pass")}
                    type={showRepeat ? "text" : "password"}
                    onChange={(e) => {
                        setRepeatCode(e.target.value);
                        clearFieldError?.("repeatCode");
                    }}
                    autoComplete="off"
                    value={repeatCode}
                    className="w-[28rem]"
                    size="sm"
                    isInvalid={!!errors?.repeatCode}
                    endContent={
                        <button type="button" onClick={() => setShowRepeat(!showRepeat)}>
                            {showRepeat ? <TbEyeOff className="text-xl text-default-400 pointer-events-none" /> : <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />}
                        </button>
                    }

                />

            </div>
            {errors?.repeatCode && (
                <p className="text-sm text-red-500">{errors.repeatCode}</p>
            )}

            <div className="flex justify-start">
                <Button className="px-4 py-2" color="primary" onPress={onSubmit}>
                    {t("save")}
                </Button>
            </div>
        </div>
    );
}
