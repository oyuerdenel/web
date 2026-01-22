"use client"

import PasswordChange from "@/components/molecules/password-change";
import TwoFactAuth from "@/components/molecules/two-fact-auth";
// import { fourDigitSchema } from "@/types/settings";
import { Button, Input } from "@heroui/react";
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
    onSubmit
}: Props) {
    const [showOld, setShowOld] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showRepeat, setShowRepeat] = useState(false);
    return (

        <>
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

                <div>
                    <p className="pb-2">Шинэ гүйлгээний нууц үг оруулна уу</p>
                    <div className="flex items-center gap-2">
                        <TwoFactAuth
                            type={showNew ? "text" : "password"}
                            value={newCode}
                            onChange={setNewCode}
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
                    <p className="pb-2">Шинэ нууц үгээ давтан оруулна уу</p>
                    <div className="flex items-center gap-2">
                        <TwoFactAuth
                            type={showRepeat ? "text" : "password"}
                            value={repeatCode}
                            onChange={setRepeatCode}
                            length={4}
                            isInvalid={!!errors?.repeatCode}
                        />
                        <button type="button" onClick={() => setShowRepeat(!showRepeat)}>
                            {showRepeat ? <TbEyeOff className="text-xl text-default-400 pointer-events-none" /> : <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />}
                        </button>
                    </div>
                    {errors?.newCode && (
                        <p className="text-sm text-red-500">{errors.newCode}</p>
                    )}
                </div>
                <Button color="primary" onPress={onSubmit}>
                    Хадгалах
                </Button>
            </div>
        </>

    );
}