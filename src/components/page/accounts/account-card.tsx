"use client";
import withSensitivity from "@/components/atom/with-sensitivity";
import { Account } from "@/lib/data/types";
import RenameModal from "@/components/modal/rename";
import { useTranslations } from "next-intl";
import {
  Button,
  ButtonProps,
  cn,
  forwardRef,
  useDisclosure,
} from "@nextui-org/react";
import {
  LuCopy,
  LuPencil,
  LuSend,
  LuInfo,
  LuNewspaper
} from "react-icons/lu";
import { useFormatter } from "next-intl";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import MoneySpan from "@/components/atom/money-span";
import withTooltip from "@/components/atom/with-tooltip";
import AccountCardBase from "./account-card-base";
import { useRef, useState } from "react";
import CollapsibleTriggered, { OnOpenChanged } from "@/components/molecules/collapsible-triggered";

export default function AccountCard({ account }: { account: Account }) {
  const t = useTranslations("accounts");
  const Span = withSensitivity((props: any) => <MoneySpan {...props} />);
  const TooltipButton = withTooltip(Button);
  const TooltipIconButton = withTooltip(IconButton);
  const { isOpen, onOpen, onClose } = useDisclosure();
  var router = useRouter();
  const [isIban,setIsIban]= useState(false)
  const handleToggleIban = () => {
    setIsIban(!isIban)
  };
  const clickCopy = (value:any) =>{
    navigator?.clipboard?.writeText(value);
      toast.info(`${value} ${t("copied")}`);
  }
  const [isOpenTrigger, setIsOpenTrigger] = useState(false);
  const ref = useRef<OnOpenChanged | null>(null);
  const handleToggleCollapsible = () => {
    const isOpen = !isOpenTrigger;
    setIsOpenTrigger(isOpen);
    ref.current?.(isOpen);
  };
  return (
    <AccountCardBase
      onPress={handleToggleCollapsible}
      bodyClassName="justify-between"
      header={
        <>
          <div className="flex flex-col items-start gap-xxs">
            <div className="">{account.account_name}</div>
            <div className="text-lg font-semibold">{ isIban ? account.account_iban : account.account_no  }</div>
          </div>
          <div className="flex items-center invisible group-hover:visible">
            <TooltipButton
              variant="light"
              content={isIban ? t("see-account-number") : t("see-iban-number")}
              onPress={handleToggleIban}
            >
              <div className={cn(
                "text-semibold",
                "group-hover:text-primary-foreground",
                "group-focus-within:text-primary-foreground"
              )}>
                { isIban ? t('account') : t('iban') }
              </div>
            </TooltipButton>
            <TooltipButton
              isIconOnly
              variant="light"
              className="w-xl h-xl min-w-xl"
              content={ isIban ? t("copy-iban-number") : t("copy-account-number")}
              onPress={()=>clickCopy(( isIban ? account.account_iban : account.account_no ))}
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
              <LuNewspaper  size="0.875rem" />
            </TooltipIconButton>
            <TooltipIconButton
              content={t("change-account-name")}
              onPress={() => {
                onOpen();
              }}
            >
              <LuPencil size="0.875rem" />
            </TooltipIconButton>
            <TooltipIconButton
              content={t("change-account-name")}
              onClick={handleToggleCollapsible}
            >
              <LuInfo  size="0.875rem" />
            </TooltipIconButton>
          </div>
          <RenameModal account={account} isOpen={isOpen} onClose={onClose} />
        </>
      }
      footer={
        <CollapsibleTriggered
          className="border-0 p-0 w-full"
          trigger={(handleOnOpenChanged) => {ref.current = handleOnOpenChanged; return null;}}
        >
          <AccountDetails account={account} />
        </CollapsibleTriggered>
      }
    /> 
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

const AccountDetailRow = ({ description, value, key } : { description:string, value:any, key:any }) => {
  return (
      <div
        key={key}
        className="flex flex-row justify-between"
      >
        <div className={cn(
          "text-start",
          "group-hover:text-primary",
          "group-focus-within:text-primary"
        )}>
          {description}
        </div>
        <div className="text-end text-content6">{value}</div>
      </div>
  );
}
const AccountDetails = ({ account } : { account:Account}) => {
  const t = useTranslations("accounts")
  const baseDetail=[
    { description: t("account-display-name"), value: account.account_name },
    { description: t("account-number"), value: account.account_no },
    { description: t("iban"), value: account.account_iban },
    { description: t("bban"), value: "BBAN" },
  ]
  const baseDetailFooter=[
    { description: "Хуримтлагдсан хүү", value: "0.00"},
    { description: "Хуримтлагдсан хүү өдрөөр", value: 12.000 },
    { description: "Хүүний хувь", value: "16%" },
  ]
  const currentDetail = [
    { description: t("balance"), value: account.balance },
    { description: t("available"), value: account.avail_balance },
  ];
  const loanDetail = [
    { description: t("balance"), value: account.account_name },
    { description: "Зээлийн үлдэгдэл", value: account.account_no },
    { description: t("start-date"), value: "2024-6-7" },
    { description: t("end-date"), value: "2024-6-7" },
  ];
  const savingDetail = [
    { description: t("balance"), value: account.balance },
    { description: t("available"), value: account.avail_balance },
    { description: t("start-date"), value: "2024-6-7" },
    { description: t("end-date"), value: "2024-6-7" },
    { description: "Боломжит ХБЗ дүн /online/", value: ""},
    { description: "Боломжит ХБЗ дүн", value: "" },
  ];
  return (
    <div className="border-t-1 border-dashed py-ssm px-md flex flex-col">
      {
        baseDetail.map((item,index)=>(
          <AccountDetailRow description={item.description} value={item.value} key={index}/>
        ))
      }
      {
        account.order==1?
          currentDetail.map((item,index)=>(<AccountDetailRow description={item.description} value={item.value} key={index}/>)):
          account.order==3?
          loanDetail.map((item,index)=>(<AccountDetailRow description={item.description} value={item.value} key={index}/>))
          :
          savingDetail.map((item,index)=>(<AccountDetailRow description={item.description} value={item.value} key={index}/>))
      }
      {
        baseDetailFooter.map((item,index)=>(
          <AccountDetailRow description={item.description} value={item.value} key={index}/>
        ))
      }
    </div>
  );
}
