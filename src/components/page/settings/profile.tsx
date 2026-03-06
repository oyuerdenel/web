"use client";

import SubtitledData from "@/components/atom/subtitle-data";
import { Button } from "@heroui/react";
import { getSession } from "next-auth/react";
import { useEffect, useState } from "react";
import ProfileChange from "./profile-change";
import { useTranslations } from "next-intl";

export default function Profile() {
    const inputStyle = { container: "border rounded-md border-default py-xs px-md flex-1 w-full bg-white" };
    const [showProfileChange, setShowProfileChange] = useState(false);
    const t = useTranslations("settings");
    const [formData, setFormData] = useState({
        customerName: '',
        customerPhone: '',
        customerEmail: ''

    });
    useEffect(() => {

        getSession().then(session => {
            if (session?.user) {
                const { name, mobile, email, } = session.user;
                setFormData((prev) => ({
                    ...prev,
                    ...(name && { customerName: name }),
                    ...(mobile && { customerPhone: mobile }),
                    ...(email && { customerEmail: email }),
                }));
            }
        });
    }, [])
    const handleOnPress = () => {
        setShowProfileChange(true);
    }

    // if (showProfileChange) return <ProfileChange />
    return (
        <>
            <div className={showProfileChange ? "hidden" : "p-6 flex flex-col items-start gap-sm border-1 border-content3 mr-xl max-w-[40rem]"}>
                <SubtitledData reversed classNames={inputStyle} subtitle={t("name")}>{formData.customerName}</SubtitledData>
                <input type="hidden" name="customerName" value={formData.customerName} />
                <SubtitledData reversed classNames={inputStyle} subtitle={t("email-address")}>{formData.customerEmail}</SubtitledData>
                <input type="hidden" name="sendersEmail" value={formData.customerEmail} />
                <SubtitledData reversed classNames={inputStyle} subtitle={t("phone")}>{formData.customerPhone}</SubtitledData>
                <input type="hidden" name="customerPhone" value={formData.customerPhone} />
                <Button color="primary" onPress={handleOnPress}> {t("update-phone-number")} </Button>
            </div>
            <div className={!showProfileChange ? "hidden" : ""}>
                <ProfileChange onClose={() => setShowProfileChange(false)} />
            </div>
        </>
    )
}