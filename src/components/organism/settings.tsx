"use client";

import { useEffect, useState } from "react";
import Profile from "../page/settings/profile";
import ChangePassword from "../page/settings/change-password";
import RecoverPassword from "../page/settings/recover-transaction-password";
import classNames from "classnames";
import { IoMdArrowDropright } from "react-icons/io";
import { useTranslations } from "next-intl";
import TwoFaAuth from "@/components/page/settings/two-fa/two-fa";
import { getSession } from "next-auth/react";
import { ROLES } from "@/global";
import { isCorporateSession } from "@/lib/utils/server";
import { QRProvider } from "../context/two-fa-qr";
import TransferChangePassword from "../page/settings/transfer-change-password";
import { useSearchParams } from "next/navigation";

export default function Settings() {
    const searchParams = useSearchParams();
    const tabParam = searchParams.get("tab");
    
    const [selectedTab, setSelectedTab] = useState("profile");
    const t = useTranslations("settings");
    const [transfer, setTransfer] = useState(false);
    const [corprate, setIsCorprate] = useState(false);

    const renderComponent = () => {
        switch (selectedTab) {
            case "profile":
                return <Profile />;
            case "password":
                return <ChangePassword />;
            case "transactionPassword":
                return <TransferChangePassword />;
            case "recoverPassword":
                return <RecoverPassword />;
            case "autoOn":
                return <QRProvider><TwoFaAuth /></QRProvider>;
            default:
                return null;
        }
    };

    useEffect(() => {
        getSession().then(session => {
            if (session?.roles) {
                session.roles?.includes(ROLES.TRANSFER) ? setTransfer(true) : setTransfer(false);
            }
            const isCorp = isCorporateSession(session);
            setIsCorprate(isCorp);

            if (tabParam) {
                setSelectedTab(tabParam);
            } else {
                isCorp ? setSelectedTab("password") : setSelectedTab("profile");
            }
        });
    }, [tabParam]);

     const tabs = [
        ...(transfer && corprate
            ? [{ id: "password", label: t("replace-password") }, { id: "autoOn", label: t("two-fa.setup-two-fa") }]
            : [{ id: "profile", label: t("personal-information") },
            { id: "password", label: t("replace-password") },
            { id: "transactionPassword", label: t("change-password") },
            { id: "recoverPassword", label: t("recover-password") }]),
    ]
    return (
        <>
            <div className="flex">
                <div className=" w-[13rem] border-1 border-content3 self-start h-auto rounded-sm">
                    <ul>
                        {tabs.map((tab) => (
                            <div key={tab.id} className="relative">
                                <li
                                    key={tab.id}
                                    onClick={() => setSelectedTab(tab.id)}
                                    className={classNames("h-[2.5rem] border-b-1 border-default-300 pl-3  flex items-center cursor-pointer transition-colors duration-200 rounded-sm",
                                        selectedTab === tab.id ? "bg-primary-500 text-background" : "hover:bg-default-200"
                                    )}
                                >
                                    {tab.label}
                                </li>

                                {selectedTab === tab.id && (
                                    <div className="absolute top-1 -right-5">
                                        <IoMdArrowDropright className="text-4xl text-primary-500 pointer-events-none" />
                                    </div>
                                )}
                            </div>
                        ))}

                    </ul>
                </div>


                <div className="flex-1 pl-4 overflow-auto">
                    {renderComponent()}
                </div>
            </div >
        </>
    );
}