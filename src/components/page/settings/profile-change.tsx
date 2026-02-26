"use client";

import { userinfo } from "@/actions/settings";
import { Input } from "@/components/atom";
import { processResponse } from "@/lib/utils";
import { Button } from "@heroui/react";
import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { getSession } from "next-auth/react";
import Profile from "./profile";
import ProfileGetCode from "./profile-get-code";
import { UserUpdateResponse } from "@/lib/data/types";
import { MdOutlineChevronLeft } from "react-icons/md";


type ProfileChangeProps = {
    onClose: () => void;
};
export default function ProfileChange({ onClose }: ProfileChangeProps) {

    console.log("render  hiigdej байна")
    const [error, setError] = useState(undefined as string | undefined);
    const [message, setMessage] = useState(undefined as string | undefined);
    const [verifyPhone, setVerifyPhone] = useState("")
    const [verifyEmail, setVerifyEmail] = useState("")
    const [showProfileGetCode, setShowProfileGetCode] = useState(false);
    const [showProfilePage, setShowProfilePage] = useState(false);
    const t = useTranslations("settings");
    const [formData, setFormData] = useState({
        profile_email: '',
        profile_phone: ''

    });

    useEffect(() => {

        getSession().then(session => {
            if (session?.user) {
                const { mobile, email, } = session.user;
                setFormData((prev) => ({
                    ...prev,
                    ...(mobile && { profile_phone: mobile }),
                    ...(email && { profile_email: email }),
                }));
            }
        });
    }, [])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };
    const handleOnPress = () => {
        setShowProfileGetCode(true);
        userinfo(formData.profile_email, formData.profile_phone)
            .then(resp => {
                var response = processResponse(resp) as UserUpdateResponse;
                setVerifyPhone(response.verify_phone);
                setVerifyEmail(response.verify_email);
                setMessage(resp.message);
            })
            .catch(e => {
                if (e instanceof Error) {
                    setError(e.message);
                } else if (!!e) {
                    setError(e as string);
                }
            })
    }
    const cancel = () => {
        setShowProfilePage(true);
    }
    if (showProfilePage) return <Profile />
    if (showProfileGetCode) return <ProfileGetCode changePhone={verifyPhone} changeMessage={message} />

    return (
        <>
            <div className="p-4 border-1 border-content3 mr-xl flex flex-col gap-2 max-w-[40rem]">
                <div className="flex gap-4">
                    <button
                        className="h-6 w-6 flex items-center justify-center bg-background border border-content4 rounded-sm"
                        onClick={cancel}
                    >
                        <MdOutlineChevronLeft size={12} />
                    </button>
                    <h1 className="mt-1">{t("update-phone-number")}</h1>
                </div>
                <div className="grid grid-cols-3 gap-4 mt-2">

                    <div className="col-span-2">
                        <Input
                            name="profile_phone"
                            label={t("phone")}
                            placeholder=" "
                            maxLength={8}
                            onChange={handleChange}
                            autoComplete="off"
                            value={formData.profile_phone}
                        />
                    </div>

                    <Button className="mt-1" color="primary" onPress={handleOnPress}> {t("save")} </Button>
                </div>
            </div>
        </>
    )
}
