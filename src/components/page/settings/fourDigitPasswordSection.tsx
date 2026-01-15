"use client"

import PasswordChange from "@/components/molecules/password-change";
import TwoFactAuth from "@/components/molecules/two-fact-auth";
import { Button, Input } from "@heroui/react";
import React from "react";
import { TbEyeCheck, TbEyeOff } from "react-icons/tb";


export default function FourDigitPasswordSection({
    oldCode,
    newCode,
    repeatCode,
    setOldCode,
    setNewCode,
    setRepeatCode,
    method,
    error,
    onSubmit
}: {
    oldCode: string;
    newCode: string;
    repeatCode: string;
    setOldCode: (v: string) => void;
    setNewCode: (v: string) => void;
    setRepeatCode: (v: string) => void;
    method?: string;
    error?: React.ReactNode;
    onSubmit: () => void;
}) {
    const [showOld, setShowOld] = React.useState(false);
    const [showNew, setShowNew] = React.useState(false);
    const [showRepeat, setShowRepeat] = React.useState(false);
    return (

        <>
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
                            length={4}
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
                            length={4}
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
        </>

    );
}