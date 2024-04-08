import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Input,useDisclosure, ModalProps} from "@nextui-org/react";
import { Account } from "@/lib/data/types";
import { Button } from "@/components/atom";
import { FiEdit} from "react-icons/fi";
import { useFormState } from "react-dom";
import { useEffect, useState } from "react";
import { BogdResponse } from "@/types";
import { changeDisplayName, changeDisplaynameResponse } from "@/actions/account";
import { useTranslations } from "next-intl";
import { processResponse } from "@/lib/utils/client";
import { AuthError, BogdError, ErrorCode } from "@/lib/utils";

const initialState: BogdResponse<any> = {
  error: null,
};

export default function RenameModal({ onClose = () => {}, account, ...props } : Omit<ModalProps, "children"> & { account: Account }) {

  var formResponse: changeDisplaynameResponse;

  const t = useTranslations("accounts");
  const [response, formAction] = useFormState(changeDisplayName, initialState);
  const [success, setSuccess] = useState(false);
  var formErrors: BogdError[] = [];

  formResponse = processResponse(response) as changeDisplaynameResponse;
  console.log("formResponse",formResponse?.success);

  useEffect(() => {
    if(formResponse?.success){
      console.log("DDDDDDDDDDDDDDDDDDDDDDDDDDDD");
      onClose();
    }
    else
      console.log("Dn");
  }, []);

  const handleModalClose = () => {
    if(formResponse?.success){
      console.log("DDDDDDDDDDDDDDDDDDDDDDDDDDDD");
      onClose();
    }
    else
      console.log("Dn");
  };
  return (
    <Modal onClose={handleModalClose} {...props}>
      <ModalContent>
        {(onClose) => (
          <>
          <ModalHeader className="flex flex-col ml-1">{t("change-account-display-name")}</ModalHeader>
          <ModalBody>
            <form action={formAction}>
              <div className="flex flex-col mb-3 pl-2">
                <span className="text-xs "> 
                  {t("account-number")}
                </span>
                <span className="text-s"> 
                  {account.account_no}
                </span>
              </div>
              <input
                type="hidden"
                name="account_no"
                value={account.account_no}
              />
              <Input
                size={"lg"}
                className=""
                endContent={
                  <FiEdit className="text-default-500 pointer-events-none"/>
                }
                name="display_name"
                label="Харагдах нэр"
                placeholder={account.account_name}
              />
              <span>
                  {formResponse?.success}
              </span>
              <div className="flex justify-end my-3">
                <Button type="submit" color="primary">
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
