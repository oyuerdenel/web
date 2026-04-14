"use client";
import {
  Button,
  CardHeader,
  cn,
  Link,
} from "@heroui/react";
import { SubmitButton } from "@/components/atom";
import { ReactNode } from "react";
import HeaderButton from "@/components/molecules/header-button";
import { LuPlus } from "react-icons/lu";
import { ColorType } from "./account-card";
export const colorMap = {
  primary: {
    400: "bg-primary-400",
    500: "bg-primary-500",
  },
  warning: {
    400: "bg-warning-400",
    500: "bg-warning-500",
  },
  tertiary: {
    400: "bg-tertiary-400",
    500: "bg-tertiary-500",
  },
} as const;
export default function CreateAccountCard({ icon=null, title, buttonName, color, url }: { icon:ReactNode, title: string, buttonName: string, color: ColorType , url:string }) {
  const selectedColor = colorMap[color as keyof typeof colorMap] ?? colorMap["primary"];
  return (
    <CardHeader className={`${selectedColor[400]} justify-between`}>
      <div className="flex flex-row items-center text-content1 font-semibold gap-sm">
        {icon}
        {title}
      </div>
      <Button
        radius="full"
        as={Link}
        target="blank"
        className={`text-red text-semibold ${selectedColor[500]}`}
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