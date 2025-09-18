"use client";
import withSensitivity from "@/components/atom/with-sensitivity";
import { Account, AccountDetailResponse } from "@/lib/data/types";
import RenameModal from "@/components/modal/rename";
import { useTranslations } from "next-intl";
import {
  Button,
  Skeleton,
  useDisclosure,
} from "@heroui/react";
import {
  LuCopy,
  LuPencil,
  LuSend,
  LuNewspaper,
  LuArrowDown,
  LuArrowUp
} from "react-icons/lu";
import {
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  cn,
} from "@heroui/react";
import { PiDotsThreeOutlineVerticalFill } from "react-icons/pi";
import { RiArrowDownDoubleLine, RiArrowUpDoubleFill } from "react-icons/ri";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import MoneySpan from "@/components/atom/money-span";
import withTooltip from "@/components/atom/with-tooltip";
import { ReactNode, Suspense, useEffect, useRef, useState } from "react";
import CollapsibleTriggered, { OnOpenChanged } from "@/components/molecules/collapsible-triggered";
import { AuthError, confirmIban, formatIban, processResponse } from "@/lib/utils";
import { fetchAccountDetail } from "@/actions/account";
import IconButton from "@/components/atom/icon-button";
import { getTranslations } from "next-intl/server";
export type ColorType = "primary" | "warning" | "tertiary";
const colorMap = {
  primary: {
    header: "bg-primary-400/15 group-hover:bg-primary-500 group-hover:text-primary-foreground group-focus-within:bg-primary-500 group-focus-within:text-primary-foreground",
    border:"data-[hover=true]:!border-b-primary",
    toolButton:"data-[focus=true]:bg-primary data-[hover=true]:bg-primary"
  },
  warning: {
    header: "bg-warning-400/15 group-hover:bg-warning-500 group-hover:text-warning-foreground group-focus-within:bg-warning-500 group-focus-within:text-warning-foreground",
    border:"data-[hover=true]:!border-b-warning",
    toolButton:"data-[focus=true]:bg-warning data-[hover=true]:bg-warning"
  },
  tertiary: {
    header: "bg-tertiary-400/15 group-hover:bg-tertiary-500 group-hover:text-tertiary-foreground group-focus-within:bg-tertiary-500 group-focus-within:text-tertiary-foreground",
    border:"data-[hover=true]:!border-b-tertiary",
    toolButton:"data-[focus=true]:bg-tertiary data-[hover=true]:bg-tertiary"
  },
} as const;
export function Copy({value, content, className, iconClassName}:{value:string, content:string, className?: string, iconClassName?: string}){
  const t = useTranslations("accounts");
  const TooltipButton = withTooltip(Button);
  const clickCopy = (text:any) => {
    navigator?.clipboard?.writeText(text);
    toast.info(`${text} ${t("copied")}`);
  }
  return(
    <TooltipButton
      isIconOnly
      variant="light"
      className={cn(
        `${className}`,
        "w-xl h-xl min-w-xl",
      )}
      content={content}
      onPress={() => clickCopy(value)}
    >
      <LuCopy
        size="1.25rem"
        className={cn(
          `${iconClassName}`,
          "text-content6",
        )}
      />
    </TooltipButton>
  )
}
export default function AccountCard({ account, color }: { account: Account, color: ColorType}) {
  const t = useTranslations("accounts");
  const Span = withSensitivity((props: any) => <MoneySpan {...props} />);
  const TooltipButton = withTooltip(Button);
  const TooltipIconButton = withTooltip(IconButton);
  const { isOpen, onOpen, onClose } = useDisclosure();
  var router = useRouter();

  const [isOpenTrigger, setIsOpenTrigger] = useState(false);
  const ref = useRef<OnOpenChanged | null>(null);
  const handleToggleCollapsible = () => {
    const isOpen = !isOpenTrigger;
    setIsOpenTrigger(isOpen);
    ref.current?.(isOpen);
  };
  const selectedColor = colorMap[color] ?? colorMap["primary"];
  return (
    <Card
      isPressable
      onPress={handleToggleCollapsible}
      as="div"
      disableRipple
      fullWidth
      isHoverable
      className="group"
      classNames={{
        base: cn(
          "border-content3 border-1",
          `${selectedColor.border}`
        ),
      }}
    >
      <CardHeader
        className={cn(
          "flex flex-row justify-between items-center gap-xs px-md py-ssm",
          `${selectedColor.header}`,
        )}
      >
        <div className="w-auto font-semibold text-sm">{account.account_name}</div>
        <div
          className={cn(
            "flex flex-1 flex-row items-center text-content6",
            "group-hover:text-primary-foreground",
            "group-focus-within:text-primary-foreground"
          )}
        >
          <div className="flex-1 text-right truncate">{formatIban(account.account_no)}</div>
          <Copy
            content={t("copy-account-number")}
            value={account.account_no}
            iconClassName={cn(
                "group-hover:text-primary-foreground",
                "group-focus-within:text-primary-foreground"
              )}
          />
        </div>
      </CardHeader>
      <CardBody
        className={cn(
          "flex flex-row items-center justify-between gap-xs py-ssm px-md bg-background",
        )}
      >
          <div
            className={cn(
              "flex flex-1 flex-col items-start",
            )}
          >
            <div className="text-content6">{t("balance")}</div>
            <Span currency={account.currency} decimal="optional" className=" text-lg font-semibold" >
              {account.avail_balance}
            </Span>
          </div>
          <div className="flex flex-none justify-center self-end p-0 m-0 invisible group-hover:visible">
            {
              isOpenTrigger ?
                null :
                <RiArrowDownDoubleLine size="1rem" className="text-content6 animate-pulse" />
            }
          </div>
          <div className="relative group flex-1">
            <div className="absolute inset-0 flex justify-end items-center visible group-hover:invisible">
              <PiDotsThreeOutlineVerticalFill size="1.25rem" className="text-content6" />
            </div>
            <div className="absolute inset-0 flex justify-end items-center flex-row gap-xs invisible group-hover:visible">
              {account.can_transfer && <TooltipIconButton
                className={`${selectedColor.toolButton} data-[focus=true]:border-0`}
                content={t("transfer-from-this-account")}
                onPress={() => {
                  router.replace("/transfer/?from_account=" + account.account_no);
                }}
              >
                <LuSend size="0.875rem" />
              </TooltipIconButton>}
              <TooltipIconButton
                className={`${selectedColor.toolButton} data-[focus=true]:border-0`}
                content={t("show-statement")}
                onPress={() => {
                  router.replace("/statement/?account_no=" + account.account_no);
                }}
              >
                <LuNewspaper size="0.875rem" />
              </TooltipIconButton>
              <TooltipIconButton
                className={`${selectedColor.toolButton} data-[focus=true]:border-0`}
                content={t("change-account-name")}
                onPress={() => {
                  onOpen();
                }}
              >
                <LuPencil size="0.875rem" />
              </TooltipIconButton>
              <TooltipIconButton
                className={`${selectedColor.toolButton} data-[focus=true]:border-0`}
                content={t("see-account-details")}
                onPress={handleToggleCollapsible}
              >
                {
                  isOpenTrigger
                    ? <LuArrowUp size="0.875rem" />
                    : <LuArrowDown size="0.875rem" />
                }
              </TooltipIconButton>
            </div>
          </div>

          <RenameModal account={account} isOpen={isOpen} onClose={onClose} />
      </CardBody>
      <CardFooter
        className={cn(
          "p-0",
          "group-hover:bg-background",
          "group-focus-within:bg-background"
        )}
      >
        <CollapsibleTriggered
          className="border-0 p-0 w-full"
          trigger={(handleOnOpenChanged) => { ref.current = handleOnOpenChanged; return null; }}
        >
          <AccountDetails account={account} />
        </CollapsibleTriggered>
      </CardFooter>
    </Card>
  );
}


const AccountDetailRow = ({ description, value }: { description: string, value: any }) => {
  return (
    <div
      className="flex flex-row justify-between"
    >
      <div className={cn(
        "text-start",
      )}>
        {description}
      </div>
      <div className="text-end text-content6">{confirmIban(value) ? formatIban(value) : value}</div>
    </div>
  );
}
const AccountDetailRowSkeleton = () => {
  /**
   * @todo i18n
   */
  const footerRows = ["Дансны нэр", "Дансны дугаар", "Үлдэгдэл", "Боломжит үлдэгдэл", "Хуримтлагдсан хүү", "Хуримтлагдсан хүү өдрөөр", "Хүүний хувь"];
  const skeletonWidths = ["w-1/6", "w-1/4", "w-1/5", "w-1/3"];
  return (
    <>
      {footerRows.map((row, index) => {
        const rnd = Math.floor(Math.random() * skeletonWidths.length);
        return (
          <div
            key={index}
            className="flex flex-row justify-between"
          >
            <div key={index} className={cn(
              "text-start",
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
const AccountDetails = ({ account }: { account: Account }) => {
  const [detaillist, setDetaillist] = useState(undefined as AccountDetailResponse | undefined)
  const router = useRouter();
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
          router.push("/login");
        } else if (e instanceof Error) {
          toast.error(e.message);
        } else if (!!e) {
          toast.error(e as string);
        }
      });
  }, []);
  return (
    <div className="border-t-1 border-dashed pb-xs pt-ssm px-md flex flex-col bg-background">
      <Suspense fallback={<AccountDetailRowSkeleton />}>
        {
          detaillist?.details?.map((item, index) => (
            <AccountDetailRow description={item.label} value={item.value} key={`${index} ${item.label} ${item.value}`} />
          ))
        }
      </Suspense>
      <div className="flex justify-center mt-sm">
        <RiArrowUpDoubleFill size="1rem" className="text-content6 animate-pulse" />
      </div>
    </div>
  );
}
