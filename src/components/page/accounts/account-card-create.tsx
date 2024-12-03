"use client";
import {
  cn,
} from "@nextui-org/react";
import {
  LuBarChart3,
  LuCopy,
  LuFileText,
  LuPencil,
  LuSend,
} from "react-icons/lu";
import AccountCardBase from "./account-card-base";
import { SubmitButton } from "@/components/atom";
import { ReactNode } from "react";

export default function CreateAccountCard({ icon=null, title, description, buttonName,  onClick  }: { icon:ReactNode, title: String, description: String, buttonName:String, onClick:()=>void }) {
  return (
    <AccountCardBase
      headerClassName="py-xs"
      bodyClassName="justify-center"
      header={
        <>
          {icon}
          <div className="flex flex-col items-start gap-1">
            <div className={cn(
                "text-lg font-bold text-primary",
                "group-hover:text-primary-foreground",
                "group-focus-within:text-primary-foreground"
            )}>
              {title}
            </div>
            <div className="text-start leading-4">{description}</div>
          </div>
        </>
      }
      body={
        <SubmitButton onClick={onClick}>{buttonName}</SubmitButton>
      }
    >
    </AccountCardBase>
  );
}