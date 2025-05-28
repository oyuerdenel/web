"use client";
import {
  Button,
  CardHeader,
  cn,
  Link,
} from "@heroui/react";
import AccountCardBase from "./account-card-base";
import { SubmitButton } from "@/components/atom";
import { ReactNode } from "react";
import HeaderButton from "@/components/molecules/header-button";
import { LuPlus } from "react-icons/lu";
const colorMap = {
  primary: {
    bg: "bg-primary-400",
    button: "bg-primary-500",
  },
  warning: {
    bg: "bg-warning-400",
    button: "bg-warning-500",
  },
  tertiary: {
    bg: "bg-tertiary-400",
    button: "bg-tertiary-500",
  },
};
export default function CreateAccountCard({ icon=null, title, buttonName, color, url }: { icon:ReactNode, title: String, buttonName:String, color: "primary" | "warning" | "tertiary" , url:string }) {
  const selectedColor = colorMap[color] ?? colorMap["primary"];
  return (
    <CardHeader className={`${selectedColor.bg} justify-between`}>
      <div className="flex flex-row items-center text-content1 font-semibold gap-sm">
        {icon}
        {title}
      </div>
      <Button
        radius="full"
        as={Link}
        target="blank"
        className={`text-red text-semibold ${selectedColor.button}`}
        href={url}
        startContent={
          <LuPlus size="1rem" className="text-background"/>
        }
      >
        <span className="text-background">{buttonName}</span>
      </Button>
    </CardHeader>
  );
}