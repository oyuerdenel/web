"use client";
import withSensitivity from "@/components/atom/with-sensitivity";
import { Account, AccountDetailResponse } from "@/lib/data/types";
import RenameModal from "@/components/modal/rename";
import { useTranslations } from "next-intl";
import {
  Button,
  cn,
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
import { PiDotsThreeOutlineVerticalFill } from "react-icons/pi";
import { RiArrowDownDoubleLine, RiArrowUpDoubleFill } from "react-icons/ri";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import MoneySpan from "@/components/atom/money-span";
import withTooltip from "@/components/atom/with-tooltip";
import AccountCardBase from "./account-card-base";
import { Suspense, useEffect, useRef, useState } from "react";
import CollapsibleTriggered, { OnOpenChanged } from "@/components/molecules/collapsible-triggered";
import { AuthError, confirmIban, formatIban, processResponse } from "@/lib/utils";
import { fetchAccountDetail } from "@/actions/account";
import IconButton from "@/components/atom/icon-button";

export default function AccountCard({ account, color }: { account: Account, color: string }) {
  const t = useTranslations("accounts");
  const Span = withSensitivity((props: any) => <MoneySpan {...props} />);
  const TooltipButton = withTooltip(Button);
  const TooltipIconButton = withTooltip(IconButton);
  const { isOpen, onOpen, onClose } = useDisclosure();
  var router = useRouter();
  const clickCopy = (value: any) => {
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
      color={color}
      isPressable
      onPress={handleToggleCollapsible}
      header={
        <>
          <div className="font-semibold text-sm">{account.account_name}</div>
          <div
            className={cn(
              "flex flex-row items-center text-content6",
              "group-hover:text-primary-foreground",
              "group-focus-within:text-primary-foreground"
            )}
          >
            <div className="flex flex-1">{formatIban(account.account_no)}</div>
            <TooltipButton
              isIconOnly
              variant="light"
              className="w-xl h-xl min-w-xl"
              content={t("copy-account-number")}
              onPress={() => clickCopy(account.account_no)}
            >
              <LuCopy
                size="1.25rem"
                className={cn(
                  "text-content6",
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
                className="data-[focus=true]:bg-primary data-[focus=true]:text-primary-foreground data-[focus=true]:border-0"
                content={t("transfer-from-this-account")}
                onPress={() => {
                  router.replace("/transfer/?from_account=" + account.account_no);
                }}
              >
                <LuSend size="0.875rem" />
              </TooltipIconButton>}
              <TooltipIconButton
                className="data-[focus=true]:bg-primary data-[focus=true]:text-primary-foreground data-[focus=true]:border-0"
                content={t("show-statement")}
                onPress={() => {
                  router.replace("/statement/?account_no=" + account.account_no);
                }}
              >
                <LuNewspaper size="0.875rem" />
              </TooltipIconButton>
              <TooltipIconButton
                className="data-[focus=true]:bg-primary data-[focus=true]:text-primary-foreground data-[focus=true]:border-0"
                content={t("change-account-name")}
                onPress={() => {
                  onOpen();
                }}
              >
                <LuPencil size="0.875rem" />
              </TooltipIconButton>
              <TooltipIconButton
                className="data-[focus=true]:bg-primary data-[focus=true]:text-primary-foreground data-[focus=true]:border-0"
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
        </>
      }
      footer={
        <CollapsibleTriggered
          className="border-0 p-0 w-full"
          trigger={(handleOnOpenChanged) => { ref.current = handleOnOpenChanged; return null; }}
        >
          <AccountDetails account={account} />
        </CollapsibleTriggered>
      }
    />
  );
}


const AccountDetailRow = ({ description, value }: { description: string, value: any }) => {
  return (
    <div
      className="flex flex-row justify-between"
    >
      <div className={cn(
        "text-start",
        "group-hover:text-primary",
        "group-focus-within:text-primary"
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
    <div className="border-t-1 border-dashed pb-xs pt-ssm px-md flex flex-col">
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
