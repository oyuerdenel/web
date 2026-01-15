"use client";
import React, { useEffect } from "react";
import { Button, Input } from "@heroui/react";
import TwoFactAuth from "@/components/molecules/two-fact-auth";
import { TbEyeCheck, TbEyeOff } from "react-icons/tb";
import PasswordChange from "@/components/molecules/password-change";

type Props = {
    oldCode: string;
    newCode: string;
    repeatCode: string;
    setOldCode: (v: string) => void;
    setNewCode: (v: string) => void;
    setRepeatCode: (v: string) => void;
    error?: React.ReactNode;
    method?: string;
    closeBack?: boolean;
    onSubmit: () => void;
};

export default function SixDigitPasswordSection({
    oldCode,
    newCode,
    repeatCode,
    setOldCode,
    setNewCode,
    setRepeatCode,
    error,
    method,
    onSubmit,
}: Props) {
    const [showOld, setShowOld] = React.useState(false);
    const [showNew, setShowNew] = React.useState(false);
    const [showRepeat, setShowRepeat] = React.useState(false);
    console.log("method", method);
    return (
        <div className="flex flex-col gap-4">
            <div>
                <p className="pb-2">Хуучин гүйлгээний нууц үгээ оруулна уу</p>
                {method === "6_DIGIT_CODE" && (
                    <div className="flex items-center gap-2">
                        <TwoFactAuth
                            type={showOld ? "text" : "password"}
                            value={oldCode}
                            onChange={setOldCode}
                        />
                        <button type="button" onClick={() => setShowOld(!showOld)}>
                            {showOld ? <TbEyeOff className="text-xl text-default-400 pointer-events-none" /> : <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />}
                        </button>
                    </div>
                )}
                {method === "4_DIGIT_CODE" && (
                    <div className="flex items-center gap-2">
                        <TwoFactAuth
                            type={showOld ? "text" : "password"}
                            value={oldCode}
                            onChange={setOldCode}
                            length={4}
                        />
                        <button type="button" onClick={() => setShowOld(!showOld)}>
                            {showOld ? <TbEyeOff className="text-xl text-default-400 pointer-events-none" /> : <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />}
                        </button>
                    </div>
                )}
                {method === "ALPHANUMERIC" && (
                    <div className="flex items-center gap-2">
                        <Input
                            isRequired
                            className="w-[28rem]"
                            size="sm"
                            name="newTransactionPassword"
                            label="Хуучин гүйлгээний нууц үг"
                            type={showOld ? "text" : "password"}
                            onChange={(e) => setOldCode(e.target.value)}
                            autoComplete="off"
                            value={oldCode}
                            endContent={
                                <button type="button" onClick={() => setShowOld(!showOld)}>
                                    {showOld ? <TbEyeOff className="text-xl text-default-400 pointer-events-none" /> : <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />}
                                </button>
                            }
                        // isInvalid={!!getError('formData', 'newTransactionPassword', errors)}
                        />
                    </div>
                )}

            </div>

            <div>
                <p className="pb-2">Шинэ гүйлгээний нууц үг оруулна уу</p>
                <div className="flex items-center gap-2">
                    <TwoFactAuth
                        type={showNew ? "text" : "password"}
                        value={newCode}
                        onChange={setNewCode}
                    />
                    <button type="button" onClick={() => setShowNew(!showNew)}>
                        {showNew ? <TbEyeOff className="text-xl text-default-400 pointer-events-none" /> : <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />}
                    </button>
                </div>
            </div>

            <div>
                <p className="pb-2">Шинэ нууц үгээ давтан оруулна уу</p>
                <div className="flex items-center gap-2">
                    <TwoFactAuth
                        type={showRepeat ? "text" : "password"}
                        value={repeatCode}
                        onChange={setRepeatCode}
                    />
                    <button type="button" onClick={() => setShowRepeat(!showRepeat)}>
                        {showRepeat ? <TbEyeOff className="text-xl text-default-400 pointer-events-none" /> : <TbEyeCheck className="text-xl text-default-400 pointer-events-none" />}
                    </button>
                </div>
            </div>

            {error && <div className="text-red-500 text-sm">{error}</div>}

            <Button color="primary" onPress={onSubmit}>
                Хадгалах
            </Button>
        </div>
    );
}
