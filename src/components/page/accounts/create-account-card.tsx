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
import { SubmitButton } from "@/components/atom";

export default function CreateAccountCard({ title, description  }: { title: String, description: String }) {
  return (
    <Card
      shadow="none"
      isHoverable
      className="group"
      classNames={{
        base: cn(
          "border-content3 border-1 mt-md",
          "data-[hover=true]:!border-transparent",
          "data-[hover=true]:!border-b-primary"
        ),
      }}
    >
      <CardHeader
        className={cn(
          "flex flex-row justify-between gap-xs py-xs px-md",
          "bg-content2",
          "group-hover:bg-primary group-hover:text-primary-foreground",
          "group-focus-within:bg-primary group-focus-within:text-primary-foreground"
        )}
      >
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
            <div className="">{description}</div>
        </div>
      </CardHeader>
      <CardBody
        className={cn(
          "flex justify-between items-center gap-xs py-ssm px-md",
          "group-hover:bg-background",
          "group-focus-within:bg-background"
        )}
      >
        <SubmitButton>нээх</SubmitButton>
      </CardBody>
    </Card>
  );
}

