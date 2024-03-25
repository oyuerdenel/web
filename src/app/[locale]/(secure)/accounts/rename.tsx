import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Input} from "@nextui-org/react";
import { Account } from "@/lib/data/types";
import { Button } from "@nextui-org/react";
import { FiMoreVertical } from "react-icons/fi";

export default function RenameModal({  isOpen, onClose, account, ...props }: { onOpen: () => void, onClose: () => void, isOpen: boolean, account: Account }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} {...props}>
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">Харагдах нэр өөрчлөх</ModalHeader>
            <ModalBody>
              <p> 
                {account.account_no} account.no ymaa
              </p>
                <Input
                  autoFocus
                  endContent={
                    <FiMoreVertical/>
                  }
                  label="Харагдах нэр"
                  placeholder="Enter your email"
                  variant="bordered"
                />
                <div className="flex py-2 px-1 justify-between">
                  
                </div>
            </ModalBody>
            <ModalFooter>
              <Button color="danger" variant="light" onPress={onClose}>
                Хаах
              </Button>
              <Button color="primary" onPress={onClose}>
                Хадгалах
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}