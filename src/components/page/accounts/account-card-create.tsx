"use client";
import {
  Button,
  CardHeader,
  cn,
} from "@heroui/react";
import AccountCardBase from "./account-card-base";
import { SubmitButton } from "@/components/atom";
import { ReactNode } from "react";
import HeaderButton from "@/components/molecules/header-button";
import { LuPlus } from "react-icons/lu";

export default function CreateAccountCard({ icon=null, title, buttonName, color, onClick }: { icon:ReactNode, title: String, buttonName:String, color:string, onClick:()=>void }) {
  return (
    <CardHeader className={`bg-${color}-400 justify-between`}>
      <div className="flex flex-row items-center text-content1 font-semibold gap-sm">
        {icon}
        {title}
      </div>
      <Button
        radius="full"
        className={`text-red text-semibold bg-${color}-500`}
        onPress={onClick}
        startContent={
          <LuPlus size="1rem" className="text-background"/>
        }
      >
        <span className="text-background">{buttonName}</span>
      </Button>
    </CardHeader>
  );
}