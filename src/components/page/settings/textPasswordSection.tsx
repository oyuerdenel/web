"use client";
import React, { useEffect, useState } from "react";
import { Button, Input } from "@heroui/react";
import TwoFactAuth from "@/components/molecules/two-fact-auth";
import { TbEyeCheck, TbEyeOff } from "react-icons/tb";
import PasswordChange from "@/components/molecules/password-change";
import { useTranslations } from "next-intl";
// import { textPasswordSchema } from "@/types/settings";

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
}: Props) {
    const [showOld, setShowOld] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showRepeat, setShowRepeat] = useState(false);
    const t = useTranslations("settings");
   
    return (
        <div className="flex flex-col gap-4">
            <div>
                <p className="pb-2">Хуучин гүйлгээний нууц үгээ оруулна уу</p>
                {method === "ALPHANUMERIC" ? (
                    <Input
                        isRequired
                        size="sm"
                        type={showOld ? "text" : "password"}
                        value={oldCode}
                        onChange={(e) => setOldCode(e.target.value)}
                        endContent={
                            <button type="button" onClick={() => setShowOld(!showOld)}>
                                {showOld ? <TbEyeOff className="text-xl text-default-400 pointer-events-none" /> : <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />}
                            </button>
                        }
                    />
                ) : (
                    <div className="flex items-center gap-2">
                        <TwoFactAuth
                            type={showOld ? "text" : "password"}
                            value={oldCode}
                            onChange={setOldCode}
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
                    type={showNew ? "text" : "password"}
                    onChange={(e) => setNewCode(e.target.value)}
                    autoComplete="off"
                    value={newCode}
                    className="w-[28rem]"
                    size="sm"
                    endContent={
                        <button type="button" onClick={() => setShowNew(!showNew)}>
                            {showNew ? <TbEyeOff className="text-xl text-default-400 pointer-events-none" /> : <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />}
                        </button>
                    }
                // isInvalid={!!getError('formData', 'newTransactionPassword', errors)}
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
                    onChange={(e) => setRepeatCode(e.target.value)}
                    autoComplete="off"
                    value={repeatCode}
                    className="w-[28rem]"
                    size="sm"
                    endContent={
                        <button type="button" onClick={() => setShowRepeat(!showRepeat)}>
                            {showRepeat ? <TbEyeOff className="text-xl text-default-400 pointer-events-none" /> : <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />}
                        </button>
                    }
                // isInvalid={!!getError('formData', 'repeatTransactionPassword', errors)}
                />

            </div>
             {errors?.repeatCode && (
                    <p className="text-sm text-red-500">{errors.repeatCode}</p>
                )}

            <Button color="primary" onPress={onSubmit}>
                Хадгалах
            </Button>
        </div>
    );
}
