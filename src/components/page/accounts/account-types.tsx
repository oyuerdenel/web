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
import CreateAccountCard from "./create-account-card";

export function AccountTypeCheckin() {
  return (
    <CreateAccountCard
        title="Онлайнаар данс нээх"
        description="Богд Банкны Мобайл банкыг ашиглан хүссэн газраас банкны бүх үйлчилгээг түргэн шуурхай авах боломжтой."
    />
  );
}
export function AccountTypeLoan() {
    return (
      <CreateAccountCard
        title="Онлайнаар зээл авах"
        description="Богд банк Таны санхүүгийн бүх төрлийн хэрэгцээ шаардлагад нийцсэн зээлийн бүтээгдэхүүн, үйлчилгээг түргэн шуурхай үзүүлж байна."
      />
    );
  }
  export function AccountTypeSaving() {
    return (
      <CreateAccountCard
        title="Онлайнаар хадгаламж нээх"
        description="Богд банк Таны санхүүгийн бүх төрлийн хэрэгцээ шаардлагад нийцсэн зээлийн бүтээгдэхүүн, үйлчилгээг түргэн шуурхай үзүүлж байна."
      />
    );
  }

