"use client";
import withSensitivity from "@/components/atom/with-sensitivity";
import { Account } from "@/lib/data/types";
import AccountDropDown from "./account-dropdown";
import { useTranslations } from "next-intl";
import { Button, Card, CardBody, CardHeader, cn } from "@nextui-org/react";
import {
  LuBarChart3,
  LuCopy,
  LuFileText,
  LuPencil,
  LuSend,
} from "react-icons/lu";
import { useFormatter } from "next-intl";
import { ReactNode } from "react";

export default function AccountCard({ account }: { account: Account }) {
  const format = useFormatter();
  const t = useTranslations("accounts");
  const Span = withSensitivity((props: any) => <span {...props} />);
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
          "flex flex-row justify-between",
          "bg-content2",
          "group-hover:bg-primary group-hover:text-primary-foreground"
        )}
      >
        <div className="flex flex-col items-start">
          <div>{account.account_name}</div>
          <div>{account.account_no}</div>
        </div>
        <div>
          <Button isIconOnly variant="light">
            <LuCopy
              size="1.5rem"
              className="group-hover:text-primary-foreground"
            />
          </Button>
        </div>
      </CardHeader>
      <CardBody className="flex sm:flex-row justify-between group-hover:bg-background items-center">
        <div className="flex flex-col items-start">
          <div>{t("balance")}</div>
          <Span>{`${format.number(account.avail_balance)} ${
            account.currency
          }`}</Span>
        </div>
        <div className="flex flex-row gap-xs">
          <IconButton>
            <LuSend size="0.75rem" />
          </IconButton>
          <IconButton>
            <LuFileText size="0.75rem" />
          </IconButton>
          <IconButton>
            <LuBarChart3 size="0.75rem" />
          </IconButton>
          <IconButton>
            <LuPencil size="0.75rem" />
          </IconButton>
        </div>
      </CardBody>
    </Card>
  );
}

function IconButton({ children, ...props }: { children: ReactNode }) {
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
