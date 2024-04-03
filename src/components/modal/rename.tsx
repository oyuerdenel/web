import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Input,useDisclosure} from "@nextui-org/react";
import { Account } from "@/lib/data/types";
import { Button } from "@nextui-org/react";
import { FiMoreVertical } from "react-icons/fi";
import { useFormState } from "react-dom";
import { useEffect } from "react";
import { BogdResponse } from "@/type";
import { change_displayname } from '@/actions/display_accountname';

const initialState: BogdResponse<any> = {
  error: null
};

export default function RenameModal({  isOpen, onClose, account, ...props }: { onOpen: () => void, onClose: () => void, isOpen: boolean, account: Account }) {
  const [response, formAction] = useFormState(change_displayname, initialState);
  const { onOpen, onOpenChange } = useDisclosure();
  useEffect(() => {
    if (response?.data)
      onOpen();
  }, [response?.data]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} {...props}>
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">Харагдах нэр өөрчлөх</ModalHeader>
            <ModalBody>
              <form action={formAction}>
                <div className="flex flex-col mb-3">
                  <span> 
                    Дансны дугаар
                  </span>
                  <span> 
                    {account.account_no}
                  </span>
                </div>
                <input
                  type="hidden"
                  name="account_no"
                  value={account.account_no}
                  />
                <Input
                  endContent={
                    <FiMoreVertical/>
                  }
                  name="display_name"
                  label="Харагдах нэр"
                  placeholder={account.account_name}
                />
                {response?.data?.message}
                <div className="flex justify-end my-3">
                  <Button type="submit">
                    Хадгалах
                  </Button>
                </div>
              </form>
            </ModalBody>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}