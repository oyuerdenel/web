import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Input,useDisclosure, ModalProps} from "@nextui-org/react";
import { Account } from "@/lib/data/types";
import { SubmitButton } from "@/components/atom";
import { FiEdit} from "react-icons/fi";
import { useFormState } from "react-dom";
import { useEffect } from "react";
import { BogdResponse } from "@/types";
import { changeDisplayName, changeDisplaynameResponse } from "@/actions/account";
import { useTranslations } from "next-intl";
import { processResponse } from "@/lib/utils/client";
import { useToast } from "@/components/ui/use-toast"

const initialState: BogdResponse<any> = {
  error: null,
  data: {success: false}
};

export default function RenameModal({ onClose = () => {}, account, ...props } : Omit<ModalProps, "children"> & { account: Account }) {
  const { toast } = useToast()
  var formResponse: changeDisplaynameResponse;
  const t = useTranslations("accounts");
  const [response, formAction] = useFormState(changeDisplayName, initialState);
  formResponse = processResponse(response) as changeDisplaynameResponse;

  const handleModalClose = () => { 
    onClose();    
  };

  useEffect(() => {
    if(formResponse?.success){
      onClose();
      toast({
        className: "top-0 left-0 flex fixed md:max-w-[420px] md:top-4 md:left-4",
        description: formResponse?.message,})
    }
  }, [response]);

  return (
    <Modal onClose={handleModalClose} {...props}>
      <ModalContent>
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
                defaultValue={account.account_name}
              />
              <div className="flex justify-end my-3">
                <SubmitButton color="primary">
                  {t("save")}
                </SubmitButton>
              </div>
            </form>
          </ModalBody>
      </ModalContent>
    </Modal>
  );
}
