"use client";

import { Account } from "@/lib/data/types";
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Button,
} from "@nextui-org/react";
import { FiMoreVertical } from "react-icons/fi";
import { Link } from "@nextui-org/react";
import { useRouter, redirect } from "next/navigation";
import RenameModal from "@/components/modal/rename";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
} from "@nextui-org/react";
import { useTranslations } from "next-intl";
import { StatementRequestBody } from "@/lib/data/types";

export default function AccountDropDown({ account }: { account: Account }) {
  var router = useRouter();
  const t = useTranslations("accounts");
  const { isOpen, onOpen, onClose } = useDisclosure();
  const handleAction = (key: any) => {
    // console.log("key: ", key);
    switch (key) {
      case "transaction":
        router.replace("/transaction/?from_account=" + account.account_no);
        break;
      case "statement":
        router.replace("/statement/?account_no=" + account.account_no);
        break;
      case "rename":
        onOpen();
        break;
      case "close":
        break;
    }
  };
  return (
    <>
      <Dropdown>
        <DropdownTrigger>
          <Button isIconOnly>
            <FiMoreVertical />
          </Button>
        </DropdownTrigger>
        <DropdownMenu
          aria-label="Static Actions"
          onAction={handleAction}
          disabledKeys={["account_number"]}
        >
          <DropdownItem key="account_number" className="">
            {account.account_no}
          </DropdownItem>
          <DropdownItem key="transaction">{t("transaction")}</DropdownItem>
          <DropdownItem key="statement">{t("history")}</DropdownItem>
          <DropdownItem key="rename">{t("change-display-name")}</DropdownItem>
          <DropdownItem key="close">{t("close-account")}</DropdownItem>
        </DropdownMenu>
      </Dropdown>
      <RenameModal account={account} isOpen={isOpen} onClose={onClose} />
    </>
  );
}
