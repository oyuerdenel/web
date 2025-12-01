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

export default function ProfileChange() {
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
                console.log("change:::::", response)
                console.log("change:::::", response.verify_phone)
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

    return (
        <>
            {showProfilePage ? (<Profile />) : (
                showProfileGetCode ? (<ProfileGetCode changePhone={verifyPhone} changeEmail={verifyEmail} changeMessage={message} />) : (
                    <div className="p-6 border-1 border-content3 mr-xl flex flex-col gap-2 max-w-[40rem]">
                        {/* <Input
                            name="profile_email"
                            label={t("email-address")}
                            placeholder=" "
                            onChange={handleChange}
                            autoComplete="off"
                            value={formData.profile_email}
                        /> */}
                        <h1>Утасны дугаар шинэчлэх</h1>
                        <Input
                            name="profile_phone"
                            label={t("phone")}
                            placeholder=" "
                            maxLength={8}
                            // type="number"
                            onChange={handleChange}
                            autoComplete="off"
                            value={formData.profile_phone}
                        />
                        <div className="grid grid-cols-2 gap-4">
                            <Button color="secondary" onPress={cancel}> {t("back")} </Button>
                            <Button color="primary" onPress={handleOnPress}> {t("save")} </Button>
                        </div>

                    </div>
                )
            )}
        </>
    )
}
