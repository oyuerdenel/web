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

export default function CreateAccountCard({ buttonName, title, description, onClick  }: { buttonName:String, title: String, description: String, onClick:()=>void }) {
  return (
    <AccountCardBase
      headerClassName="py-xs"
      bodyClassName="justify-center"
      header={
        <>
          <LuCopy
            size="3rem"
            className={cn(
              "mr-sm",
              "group-hover:text-primary-foreground",
              "group-focus-within:text-primary-foreground"
            )}
          />
          <div className="flex flex-col items-start">
            <div className={cn(
                "text-lg font-bold text-primary",
                "group-hover:text-primary-foreground",
                "group-focus-within:text-primary-foreground"
            )}>
              {title}
            </div>
            <div>{description}</div>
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

// export const SubmitButton = ({ onClick, children }: { onClick: () => void, children: React.ReactNode }) => {
//     return (
//       <button onClick={onClick} className="">
//         {children}
//       </button>
//     );
//   };