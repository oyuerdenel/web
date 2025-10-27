"use client";

import { useState } from "react";
import Profile from "../page/settings/profile";
import TransactionChangePassword from "../page/settings/transaction-change-password";
import ChangePassword from "../page/settings/change-password";
import RecoverPassword from "../page/settings/recover-transaction-password";
import classNames from "classnames";
import { IoMdArrowDropright } from "react-icons/io";
import { useTranslations } from "next-intl";
import Auth from "@/app/[locale]/(secure)/two-fa-auth/page-client";

export default function Settings() {
    const [selectedTab, setSelectedTab] = useState("profile");
    const t = useTranslations("settings");

    const renderComponent = () => {
        switch (selectedTab) {
            case "profile":
                return <Profile />;
            case "password":
                return <ChangePassword />;
            case "transactionPassword":
                return <TransactionChangePassword />;
            case "recoverPassword":
                return <RecoverPassword />;
            case "autoOn":
                return <Auth />;
            default:
                return null;
        }
    };

    const tabs = [
        { id: "profile", label: t("personal-information")},
        { id: "password", label: t("replace-password") },
        { id: "transactionPassword", label: t("change-password") },
        { id: "recoverPassword", label: t("recover-password")},
        { id: "autoOn", label: t("two-fa.setup-two-fa")}
    ]
    return (
        <>
            <div className="flex">
                <div className=" w-[13rem]  border-1 border-content3 self-start h-auto rounded-sm">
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
                            
                            { selectedTab === tab.id && (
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