"use client"

import { Account } from "@/lib/data/types";
import {Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Button} from "@nextui-org/react";
import { FiMoreVertical } from "react-icons/fi";
import { Link } from "@nextui-org/react";
import { useRouter,redirect } from "next/navigation";
import RenameModal from "@/components/modal/rename";
import {Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure} from "@nextui-org/react";


export default function AccountDropDown ({ account }: { account: Account }){
  var router = useRouter();
  const {isOpen, onOpen, onClose} = useDisclosure();
  const handleAction = (key : any ) => {
    console.log("key: ", key);
    switch(key) {
      case 'transaction': router.replace("/transaction")
        break;
      case 'history': onOpen()
        break;
      case 'rename': <RenameModal
                        account={account}
                        isOpen={isOpen}
                        onOpen={onOpen}
                        onClose={onClose}
                      />
        break;
      case 'close':
        break;
    }
  }
  return(
    <>
      <Dropdown>
        <DropdownTrigger>
          <Button isIconOnly >
            <FiMoreVertical/>
          </Button>
        </DropdownTrigger>
        <DropdownMenu aria-label="Static Actions" onAction={handleAction}  disabledKeys={["account_number"]}>
          <DropdownItem key="account_number" className="">{account.account_no}</DropdownItem>
          <DropdownItem key="transaction">Шилжүүлэг</DropdownItem>
          <DropdownItem key="history">Хуулга</DropdownItem>
          <DropdownItem key="rename">Харагдах нэр өөрчлөх</DropdownItem>
          <DropdownItem key="close">Данс хаах</DropdownItem>
        </DropdownMenu>
      </Dropdown> 
      <RenameModal
        account={account}
        isOpen={isOpen}
        onOpen={onOpen}
        onClose={onClose}
      />
    </>
  )
}
