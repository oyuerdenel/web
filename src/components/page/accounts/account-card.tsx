"use client";
import withSensitivity from "@/components/atom/with-sensitivity";
import { Account } from "@/lib/data/types";
import RenameModal from "@/components/modal/rename";
import { useTranslations } from "next-intl";
import {
  Button,
  ButtonProps,
  Card,
  CardBody,
  CardHeader,
  cn,
  forwardRef,
  Tooltip,
  useDisclosure,
} from "@nextui-org/react";
import {
  LuBarChart3,
  LuCopy,
  LuFileText,
  LuPencil,
  LuSend,
} from "react-icons/lu";
import { useFormatter } from "next-intl";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import MoneySpan from "@/components/atom/money-span";
import withTooltip from "@/components/atom/with-tooltip";
import AccountCardBase from "./account-card-base";
import { useRef, useState } from "react";

export default function AccountCard({ account }: { account: Account }) {
  const format = useFormatter();
  const t = useTranslations("accounts");
  const Span = withSensitivity((props: any) => <MoneySpan {...props} />);
  const TooltipButton = withTooltip(Button);
  const TooltipIconButton = withTooltip(IconButton);
  const { isOpen, onOpen, onClose } = useDisclosure();
  var router = useRouter();
  const [Iban,setIban]= useState(false)
  const handleToggleIban = () => {
    setIban(!Iban)
  };
  const clickCopy = (value:any) =>{
    if(!Iban){
      console.log("f")
      navigator?.clipboard?.writeText(value);
      toast.info(`${value} ${t("copied")}`);
    }
    else{
      navigator?.clipboard?.writeText(value.length);
      toast.info(`${value.length} ${t("copied")}`);
    }
  }
  return (
    <AccountCardBase
      bodyClassName="justify-between"
      header={
        <>
          <div className="flex flex-col items-start gap-xxs">
            <div className="">{account.account_name}</div>
            <div className="text-lg font-semibold">{ Iban ? account.account_no.length : account.account_no  }</div>
          </div>
          <div className="flex items-center invisible group-hover:visible">
            <TooltipButton
              isIconOnly
              variant="light"
              content={Iban ? t("see-account-number") : t("see-iban-number")}
              onPress={handleToggleIban}
            >
              <div className={cn(
                "text-semibold",
                "group-hover:text-primary-foreground",
                "group-focus-within:text-primary-foreground"
              )}>
                { Iban ? 'Данс' : 'IBAN' }
              </div>
            </TooltipButton>
            <TooltipButton
              isIconOnly
              variant="light"
              className="w-xl h-xl min-w-xl"
              content={Iban?t("copy-iban-number"):t("copy-account-number")}
              onPress={()=>clickCopy((account.account_no))}
            >
              <LuCopy
                size="1.25rem"
                className={cn(
                  "group-hover:text-primary-foreground",
                  "group-focus-within:text-primary-foreground"
                )}
              />
            </TooltipButton>
          </div>
        </>
      }
      body={
        <>
          <div
            className={cn(
              "flex flex-col items-start",
              "group-hover:text-primary",
              "group-focus-within:text-primary"
            )}
          >
            <div className="">{t("balance")}</div>
            <Span
              currency={account.currency}
              decimal="optional"
              className=" text-lg font-bold"
            >
              {account.avail_balance}
            </Span>
          </div>
          <div className="flex flex-row gap-xs invisible group-hover:visible">
            <TooltipIconButton
              content={t("transfer-from-this-account")}
              onPress={() => {
                router.replace("/transfer/?from_account=" + account.account_no);
              }}
            >
              <LuSend size="0.875rem" />
            </TooltipIconButton>
            <TooltipIconButton
              content={t("show-statement")}
              onPress={() => {
                router.replace("/statement/?account_no=" + account.account_no);
              }}
            >
              <LuFileText size="0.875rem" />
            </TooltipIconButton>
            <TooltipIconButton
              content={t("change-account-name")}
              onPress={() => {
                onOpen();
              }}
            >
              <LuPencil size="0.875rem" />
            </TooltipIconButton>
          </div>
          <RenameModal account={account} isOpen={isOpen} onClose={onClose} />
        </>
      }
    >
    </AccountCardBase>   
  );
}

const IconButton = forwardRef(({ children, ...props }: ButtonProps, ref) => {
  return (
    <Button
      ref={ref}
      isIconOnly
      variant="bordered"
      className={`rounded-sm w-xl h-xl p-sm
        border-1 min-w-lg
        hover:bg-primary hover:text-primary-foreground hover:border-0
        data-[focus=true]:bg-primary data-[focus=true]:text-primary-foreground data-[focus=true]:border-0
        `}
      {...props}
    >
      {children}
    </Button>
  );
});
