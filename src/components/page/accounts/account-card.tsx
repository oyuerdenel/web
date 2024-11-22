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

export default function AccountCard({ account }: { account: Account }) {
  const format = useFormatter();
  const t = useTranslations("accounts");
  const Span = withSensitivity((props: any) => <MoneySpan {...props} />);
  const TooltipButton = withTooltip(Button);
  const TooltipIconButton = withTooltip(IconButton);
  var router = useRouter();

  const { isOpen, onOpen, onClose } = useDisclosure();
  return (
    <Card
      shadow="none"
      isHoverable
      className="group"
      classNames={{
        base: cn(
          "border-content3 border-1",
          "data-[hover=true]:!border-transparent",
          "data-[hover=true]:!border-b-primary"
        ),
      }}
    >
      <CardHeader
        className={cn(
          "flex flex-row justify-between gap-xs py-ssm px-md",
          "bg-content2",
          "group-hover:bg-primary group-hover:text-primary-foreground",
          "group-focus-within:bg-primary group-focus-within:text-primary-foreground"
        )}
      >
        <div className="flex flex-col items-start gap-xxs">
          <div className="">{account.account_name}</div>
          <div className="text-lg font-semibold">{account.account_no}</div>
        </div>
        <div className="invisible group-hover:visible">
          <TooltipButton
            isIconOnly
            variant="light"
            className="w-xl h-xl min-w-xl"
            content={t("copy-account-number")}
            onPress={() => {
              navigator?.clipboard?.writeText(account.account_no);
              toast.info(`${account.account_no} ${t("copied")}`);
            }}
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
      </CardHeader>
      <CardBody
        className={cn(
          "flex flex-row justify-between items-center gap-xs py-ssm px-md",
          "group-hover:bg-background",
          "group-focus-within:bg-background"
        )}
      >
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
            <LuSend size="0.75rem" />
          </TooltipIconButton>
          <TooltipIconButton
            content={t("show-statement")}
            onPress={() => {
              router.replace("/statement/?account_no=" + account.account_no);
            }}
          >
            <LuFileText size="0.75rem" />
          </TooltipIconButton>
          <TooltipIconButton
            content={t("change-account-name")}
            onPress={() => {
              onOpen();
            }}
          >
            <LuPencil size="0.75rem" />
          </TooltipIconButton>
        </div>
      </CardBody>
      <RenameModal account={account} isOpen={isOpen} onClose={onClose} />
    </Card>
  );
}

const IconButton = forwardRef(({ children, ...props }: ButtonProps, ref) => {
  return (
    <Button
      ref={ref}
      isIconOnly
      variant="bordered"
      className={`rounded-sm w-xl h-xl sm:w-lg sm:h-lg p-sm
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
