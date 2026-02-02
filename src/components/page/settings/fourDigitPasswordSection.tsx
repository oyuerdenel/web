"use client"

import NumberInput from "@/components/molecules/number-input";
import TwoFactAuth from "@/components/molecules/two-fact-auth";
import { Button, Input } from "@heroui/react";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import { TbEyeCheck, TbEyeOff } from "react-icons/tb";

type Props = {
    oldCode: string;
    newCode: string;
    repeatCode: string;
    setOldCode: (v: string) => void;
    setNewCode: (v: string) => void;
    setRepeatCode: (v: string) => void;
    errors?: Record<string, string>;
    method?: string;
    onSubmit: () => void;
    clearFieldError?: (field: "oldCode" | "newCode" | "repeatCode") => void;
}
export default function FourDigitPasswordSection({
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

        <>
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
                            isInvalid={!!errors?.oldCode}
                            onChange={(e) => {
                                setOldCode(e.target.value);
                                clearFieldError?.("oldCode");
                            }}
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

                <div>
                    <p className="pb-2">{t("transaction-new-password")}</p>
                    <div className="flex items-center gap-2">
                        <NumberInput
                            type={showNew ? "text" : "password"}
                            value={newCode}
                            onChange={(val) => {
                                setNewCode(val);
                                clearFieldError?.("newCode");
                            }}
                            length={4}
                            isInvalid={!!errors?.newCode}
                        />
                        <button type="button" onClick={() => setShowNew(!showNew)}>
                            {showNew ? <TbEyeOff className="text-xl text-default-400 pointer-events-none" /> : <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />}
                        </button>
                    </div>
                    {errors?.newCode && (
                        <p className="text-sm text-red-500">{errors.newCode}</p>
                    )}
                </div>

                <div>
                    <p className="pb-2">{t("transaction-repeat-password")}</p>
                    <div className="flex items-center gap-2">
                        <NumberInput
                            type={showRepeat ? "text" : "password"}
                            value={repeatCode}
                            onChange={(val) => {
                                setRepeatCode(val);
                                clearFieldError?.("repeatCode");
                            }}
                            length={4}
                            isInvalid={!!errors?.repeatCode}
                        />
                        <button type="button" onClick={() => setShowRepeat(!showRepeat)}>
                            {showRepeat ? <TbEyeOff className="text-xl text-default-400 pointer-events-none" /> : <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />}
                        </button>
                    </div>
                    {errors?.repeatCode && (
                        <p className="text-sm text-red-500">{errors.repeatCode}</p>
                    )}
                </div>
                <div className="flex justify-start">
                    <Button className="px-4 py-2" color="primary" onPress={onSubmit}>
                        {t("save")}
                    </Button>
                </div>
            </div>
        </>

    );
}