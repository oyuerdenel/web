"use client";
import withSensitivity from "@/components/atom/with-sensitivity";
import { Account, AccountDetailResponse } from "@/lib/data/types";
import RenameModal from "@/components/modal/rename";
import { useTranslations } from "next-intl";
import {
  Button,
  ButtonProps,
  cn,
  forwardRef,
  Skeleton,
  useDisclosure,
} from "@nextui-org/react";
import {
  LuCopy,
  LuPencil,
  LuSend,
  LuInfo,
  LuNewspaper,
  LuArrowDown,
  LuArrowUp
} from "react-icons/lu";
import { RiArrowDownDoubleLine, RiArrowUpDoubleFill  } from "react-icons/ri";
import { useFormatter } from "next-intl";
import { redirect, useRouter } from "next/navigation";
import { toast } from "sonner";
import MoneySpan from "@/components/atom/money-span";
import withTooltip from "@/components/atom/with-tooltip";
import AccountCardBase from "./account-card-base";
import { Suspense, useEffect, useRef, useState } from "react";
import CollapsibleTriggered, { OnOpenChanged } from "@/components/molecules/collapsible-triggered";
import { fetchStatements } from "@/actions/statement";
import { AuthError, processResponse } from "@/lib/utils";
import { fetchAccountDetail } from "@/actions/account";
import { IoCompassOutline } from "react-icons/io5";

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
      isPressable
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
                "flex flex-1 flex-col items-start",
                "group-hover:text-primary",
                "group-focus-within:text-primary"
              )}
            >
              <div className="">{t("balance")}</div>
              <Span currency={account.currency} decimal="optional" className=" text-lg font-bold" >
                {account.avail_balance}
              </Span>
            </div>
            <div className="flex flex-none justify-center self-end p-0 m-0 invisible group-hover:visible">
              {
                isOpenTrigger?
                null:
                <RiArrowDownDoubleLine size="1rem" className="text-content6 animate-pulse"/>
              }
            </div>
            <div className="flex flex-1 justify-end flex-row gap-xs invisible group-hover:visible">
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
                content={t("see-account-details")}
                onClick={handleToggleCollapsible}
              >
                {
                  isOpenTrigger
                  ?<LuArrowUp  size="0.875rem" />
                  :<LuArrowDown  size="0.875rem" />
                }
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
const AccountDetailRowSkeleton = () => {
  const footerRows = ["Дансны нэр","Дансны дугаар","IBAN","BBAN","Үлдэгдэл","Боломжит үлдэгдэл","Хуримтлагдсан хүү", "Хуримтлагдсан хүү өдрөөр", "Хүүний хувь"];
  const skeletonWidths = ["w-1/6", "w-1/4", "w-1/5", "w-1/3"];
  return (
    <>
      {footerRows.map((row, index) => {
        const rnd = Math.floor(Math.random() * skeletonWidths.length);
        return(
          <div
            key={index}
            className="flex flex-row justify-between"
          >
            <div key={index} className={cn(
              "text-start",
              "group-hover:text-primary",
              "group-focus-within:text-primary"
            )}>
              {row}
            </div>
            <Skeleton key={index} className={cn("h-3 rounded-lg", skeletonWidths[rnd])} />
          </div>
        )
      })}
    </>
  );
}
const AccountDetails = ({ account } : { account:Account}) => {
  const [detaillist,setDetaillist]=useState( undefined as AccountDetailResponse | undefined)
  useEffect(() => {
    fetchAccountDetail(account.account_no)
      .then((rsp) => {
        return Promise.resolve(processResponse(rsp));
      })
      .then((resp: AccountDetailResponse) => {
        setDetaillist(resp);
      })
      .catch((e) => {
        if (e instanceof AuthError) {
          redirect("/login");
        } else if (e instanceof Error) {
          toast.error(e.message);
        } else if (!!e) {
          toast.error(e as string);
        }
      });   
  }, []);
  return (
    <div className="border-t-1 border-dashed pb-xs pt-ssm px-md flex flex-col">
      <Suspense fallback={<AccountDetailRowSkeleton/>}>
        {
          detaillist?.details?.map((item,index)=>(
            <AccountDetailRow description={item.label} value={item.value} key={`${index} ${item.label} ${item.value}`}/>
          ))
        }
      </Suspense>
      <div className="flex justify-center mt-sm">
        <RiArrowUpDoubleFill size="1rem" className="text-content6 animate-pulse"/>
      </div>
    </div>
  );
}
