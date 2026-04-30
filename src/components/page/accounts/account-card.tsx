"use client";
import withSensitivity from "@/components/atom/with-sensitivity";
import { Account, AccountDetailResponse } from "@/lib/data/types";
import RenameModal from "@/components/modal/rename";
import { useTranslations } from "next-intl";
import {
  Skeleton,
  useDisclosure,
} from "@heroui/react";
import {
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
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import CollapsibleTriggered, { OnOpenChanged } from "@/components/molecules/collapsible-triggered";
import { AuthError, confirmIban, formatIban, processResponse } from "@/lib/utils";
import { fetchAccountDetail } from "@/actions/account";
import IconButton from "@/components/atom/icon-button";
import { CopyButton } from "@/components/atom/copy-button";
import IbanSpan from "@/components/atom/iban-span";

export type ColorType = "primary" | "warning" | "tertiary" | string;

type ColorMapType = {
  primary: { header: string; border: string; toolButton: string };
  warning: { header: string; border: string; toolButton: string };
  tertiary: { header: string; border: string; toolButton: string };
};

const colorMap: ColorMapType = {
  primary: {
    header: "bg-primary-400/15 group-hover:bg-primary-500 group-hover:text-primary-foreground group-focus-within:bg-primary-500 group-focus-within:text-primary-foreground",
    border: "data-[hover=true]:!border-b-primary",
    toolButton: "data-[focus=true]:bg-primary data-[hover=true]:bg-primary"
  },
  warning: {
    header: "bg-warning-400/15 group-hover:bg-warning-500 group-hover:text-warning-foreground group-focus-within:bg-warning-500 group-focus-within:text-warning-foreground",
    border: "data-[hover=true]:!border-b-warning",
    toolButton: "data-[focus=true]:bg-warning data-[hover=true]:bg-warning"
  },
  tertiary: {
    header: "bg-tertiary-400/15 group-hover:bg-tertiary-500 group-hover:text-tertiary-foreground group-focus-within:bg-tertiary-500 group-focus-within:text-tertiary-foreground",
    border: "data-[hover=true]:!border-b-tertiary",
    toolButton: "data-[focus=true]:bg-tertiary data-[hover=true]:bg-tertiary"
  },
};

/**
 * backend-ээс шууд "54,656.34" гэсэн утгатай string тоо эсвэл "5.55%" хувь ирж байгаа тул ялгаж
 * салгах зориулттай regex
 */
const detailValueRegex = {
  money: /^[+-]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|\.\d+)$/,
  percent: /^[+-]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|\.\d+)%$/,
  string: /^[\s\S]*$/u,
};

/**
 * detailValueRegex.money.test("930,198.54")  => true
 * detailValueRegex.percent.test("6.60%")    => true
 * detailValueRegex.unicodeString.test("Текст") => true
 *
 * @returns "money" | "percent" | "string"
 */
const getDetailValueType: (value: string) => "money" | "percent" | "string" | string = (value: string) => {
  if (detailValueRegex.percent.test(value)) return "percent";
  if (detailValueRegex.money.test(value)) return "money";
  return "string";
};

export default function AccountCard({ account, color }: { account: Account, color: ColorType }) {
  const t = useTranslations("accounts");
  var router = useRouter();

  const Span = withSensitivity((props: any) => <MoneySpan {...props} />);
  const TooltipIconButton = withTooltip(IconButton);
  const { isOpen: isRenameModalOpen, onOpen, onClose } = useDisclosure();
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const ref = useRef<OnOpenChanged | null>(null);

  const handleToggleCollapsible = () => {
    setIsDetailsOpen(prev => (!prev));
    ref.current?.(!isDetailsOpen);
  };

  const collapseTrigger = useMemo(() => (handleOnOpenChanged: OnOpenChanged) => { ref.current = handleOnOpenChanged; return null; }, []);

  const selectedColor = colorMap[color as keyof ColorMapType] ?? colorMap.primary;

  const handleTransferFromAccount = useCallback(() => {
    router.replace("/transfer/?from_account=" + account.account_no);
  }, []);

  const handleShowStatement = useCallback(() => {
    router.replace("/statement/?account_no=" + account.account_no);
  }, []);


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
        <div className="flex flex-1 flex-row items-center text-content6 group-hover:text-primary-foreground group-focus-within:text-primary-foreground">
          <div className="flex-1 text-right truncate"><IbanSpan>{account.account_no}</IbanSpan></div>
          <CopyButton
            content={t("copy-account-number")}
            value={account.account_no}
            iconClassName="group-hover:text-primary-foreground group-focus-within:text-primary-foreground"
          />
        </div>
      </CardHeader>
      <CardBody className="flex flex-row items-center justify-between gap-xs py-ssm px-md bg-background">
        <div className="flex flex-1 flex-col items-start">
          <div className="text-content6">{t("balance")}</div>
          <Span currency={account.currency} decimal="optional" className="text-lg font-semibold" >
            {account.avail_balance}
          </Span>
        </div>
        <div className="flex flex-none justify-center self-end p-0 m-0 invisible group-hover:visible">
          {
            isDetailsOpen ?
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
              onPress={handleTransferFromAccount}
            >
              <LuSend size="0.875rem" />
            </TooltipIconButton>}
            <TooltipIconButton
              className={`${selectedColor.toolButton} data-[focus=true]:border-0`}
              content={t("show-statement")}
              onPress={handleShowStatement}
            >
              <LuNewspaper size="0.875rem" />
            </TooltipIconButton>
            <TooltipIconButton
              className={`${selectedColor.toolButton} data-[focus=true]:border-0`}
              content={t("change-account-name")}
              onPress={onOpen}
            >
              <LuPencil size="0.875rem" />
            </TooltipIconButton>
            <TooltipIconButton
              className={`${selectedColor.toolButton} data-[focus=true]:border-0`}
              content={t("see-account-details")}
              onPress={handleToggleCollapsible}
            >
              {
                isDetailsOpen
                  ? <LuArrowUp size="0.875rem" />
                  : <LuArrowDown size="0.875rem" />
              }
            </TooltipIconButton>
          </div>
        </div>

        <RenameModal account={account} isOpen={isRenameModalOpen} onClose={onClose} />
      </CardBody>
      <CardFooter className="p-0 group-hover:bg-background group-focus-within:bg-background">
        <CollapsibleTriggered
          className="border-0 p-0 w-full"
          trigger={collapseTrigger}
        >
          <AccountDetails account={account} isOpen={isDetailsOpen} />
        </CollapsibleTriggered>
      </CardFooter>
    </Card>
  );
}

const AccountDetails = ({ account, isOpen = false }: { account: Account, isOpen: boolean }) => {
  const [detaillist, setDetaillist] = useState(undefined as AccountDetailResponse | undefined);

  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  const router = useRouter();

  useEffect(() => {
    if (isOpen && !detaillist) {
      setIsLoadingDetails(true);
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
        })
        .finally(() => {
          setIsLoadingDetails(false);
        });
    }
  }, [isOpen]);

  return (
    <div className="border-t-1 border-dashed pb-xs pt-ssm px-md flex flex-col bg-background">
      {isLoadingDetails && <AccountDetailRowSkeleton />}
      {!isLoadingDetails &&
        detaillist?.details?.map((item, index) => (
          <AccountDetailRow description={item.label} value={item.value} key={`${index} ${item.label} ${item.value}`} />
        ))
      }
      <div className="flex justify-center mt-sm">
        <RiArrowUpDoubleFill size="1rem" className="text-content6 animate-pulse" />
      </div>
    </div>
  );
}

const AccountDetailRow = ({ description, value }: { description: string, value: any }) => {

  return (
    <div className="flex flex-row justify-between">
      <div className="text-start text-content6">
        {description}
      </div>
      <DetailValue>{value}</DetailValue>
    </div>
  );
}

/**
 * backend-ээс шууд "12,345.67" гэсэн утгатай string тоо эсвэл "5.55%" хувь ирж байгаа тул ялгаж
 * өөр өөр format-аар value харуулах component
 *
 * @param param0
 * @returns
 */
const DetailValue = ({ children: value }: { children: any }) => {

  if (confirmIban(value)) {
    return <div className="text-end" data-value-type={"iban"}><IbanSpan>{value}</IbanSpan></div>;
  }

  let valueText = typeof value === "string" ? value : String(value);
  const valueType = getDetailValueType(valueText);

  if(valueType === "money") {
    valueText = valueText.replace(/,/g, "");
    return <MoneySpan className="text-end" data-value-type={valueType}>{+valueText}</MoneySpan>;
  }

  if (valueType === "percent") {
    const normalizedValue = valueText.replace(/^([+-]?)(\.)/, "$10.");
    return (
      <div className="text-end" data-value-type={valueType}>{normalizedValue}</div>
    );
  }

  return (
    <div className="text-end" data-value-type={valueType}>{value}</div>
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
            <div key={`label_${index}`} className="text-start text-content6">
              {row}
            </div>
            <Skeleton key={`skeleton_${index}`} className={cn("h-3 rounded-lg", skeletonWidths[rnd])} />
          </div>
        )
      })}
    </>
  );
}
