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
import { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function AccountCard({ account }: { account: Account }) {
  const format = useFormatter();
  const t = useTranslations("accounts");
  const Span = withSensitivity((props: any) => <span {...props} />);
  var router = useRouter();

  const { isOpen, onOpen, onClose } = useDisclosure();
  return (
    <Card
      shadow="none"
      isHoverable
      className="group"
      classNames={{
        base: cn(
          "border-content3 border-1 group-hover: group-hover:",
          "data-[hover=true]:!border-transparent",
          "data-[hover=true]:!border-b-primary"
        ),
      }}
    >
      <CardHeader
        className={cn(
          "flex flex-row justify-between py-xs px-sm",
          "bg-content2",
          "group-hover:bg-primary group-hover:text-primary-foreground"
        )}
      >
        <div className="flex flex-col items-start">
          <div className="text-[0.625rem]">{account.account_name}</div>
          <div className="text-xs">{account.account_no}</div>
        </div>
        <div>
          <Button
            isIconOnly
            variant="light"
            onPress={() => {
              navigator.clipboard.writeText(account.account_no);
              toast.info("8000021900 copied");
            }}
          >
            <LuCopy
              size="1.5rem"
              className="group-hover:text-primary-foreground"
            />
          </Button>
        </div>
      </CardHeader>
      <CardBody className="flex sm:flex-row justify-between group-hover:bg-background items-center p-sm">
        <div className="flex flex-col items-start group-hover:text-primary">
          <div className="text-[0.625rem]">{t("balance")}</div>
          <Span className="text-xs">{`${format.number(account.avail_balance)} ${
            account.currency
          }`}</Span>
        </div>
        <div className="flex flex-row gap-xs">
          <IconButton
            onPress={() => {
              router.replace("/transfer/?from_account=" + account.account_no);
            }}
          >
            <LuSend size="0.75rem" />
          </IconButton>
          <IconButton
            onPress={() => {
              router.replace("/statement/?account_no=" + account.account_no);
            }}
          >
            <LuFileText size="0.75rem" />
          </IconButton>
          <IconButton>
            <LuBarChart3 size="0.75rem" />
          </IconButton>
          <IconButton
            onPress={() => {
              onOpen();
            }}
          >
            <LuPencil size="0.75rem" />
          </IconButton>
        </div>
      </CardBody>
      <RenameModal account={account} isOpen={isOpen} onClose={onClose} />
    </Card>
  );
}

function IconButton({ children, ...props }: ButtonProps) {
  return (
    <Button
      isIconOnly
      variant="bordered"
      className="rounded-sm w-xl h-xl sm:w-lg sm:h-lg p-sm border-1 min-w-lg"
      {...props}
    >
      {children}
    </Button>
  );
}
