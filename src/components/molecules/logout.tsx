"use client";

import { signOut } from "next-auth/react";
import HeaderButton from "./header-button";
import { ButtonProps } from "@heroui/react";
import { IoIosLogOut } from "react-icons/io";

export default function Logout(props: ButtonProps) {

    const handleToggle = () => {
        signOut();
    };
    return (
        <HeaderButton onPress={handleToggle} {...props}>
            <IoIosLogOut className="text-base"/>
        </HeaderButton>
    );
}
