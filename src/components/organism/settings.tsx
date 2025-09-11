"use client";

import { Link } from "@heroui/react";
import { useState } from "react";
import Profile from "../page/settings/profile";
import ForgetPassword from "../page/settings/forget-password";
import TransactionChangePassword from "../page/settings/transaction-change-password";
import Separator from "../atom/separator";
import ChangePassword from "../page/settings/change-password";
import RecoverPassword from "../page/settings/recover-transaction-password";
import { GoArrowRight } from "react-icons/go";

export default function Settings() {
    const [selectedTab, setSelectedTab] = useState("profile");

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
            default:
                return null;
        }
    };
    return (
        <div className="flex ml-12 ">
            <div className=" w-[20rem] h-[25rem] shadow-xl p-6 rounded-lg ">
                <ul >
                    <li className="border-b-1 border-default-300 pb-4 pt-8" onClick={() => setSelectedTab("profile")}>Хувийн мэдээлэл  <GoArrowRight /></li>
                    <li className="border-b-1 border-default-300 pb-4 pt-8" onClick={() => setSelectedTab("password")}>Нэвтрэх нууц үг солих  <GoArrowRight /></li>
                    <li className="border-b-1 border-default-300 pb-4 pt-8" onClick={() => setSelectedTab("transactionPassword")}>Гүйлгээний нууц үг солих <GoArrowRight /></li>
                    <li className="border-b-1 border-default-300 pb-4 pt-8" onClick={() => setSelectedTab("recoverPassword")}>Гүйлгээний нууц үг сэргээх <GoArrowRight /></li>
                    {/* <li onClick={() => setSelectedTab("recoverPassword")}>Гүйлгээний нууц үг солих</li> */}
                </ul>
            </div>
            <div style={{ flex: 1, padding: "20px" }}>
                {renderComponent()}
            </div>
        </div>
    );
}