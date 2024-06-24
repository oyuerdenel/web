import CollapsibleTriggered, {
  OnOpenChanged,
} from "@/components/molecules/collapsible-triggered";
import {
  Button,
  Checkbox,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@nextui-org/react";
import { useState } from "react";
import { TbChevronRight } from "react-icons/tb";

export default function CreateInvoiceModal({
  isOpen,
  onOpenChange = () => {},
  onDone = (vatNum: string | undefined) => {},
  defaultVatSelected = false,
  defaultVatNum,
}: {
  isOpen: boolean;
  onDone: (vatNum: string | undefined) => void;
  defaultVatSelected?: boolean;
  defaultVatNum?: string;
  onOpenChange: (isOpen: boolean) => void;
}) {
  const [vatNum, setVatNum] = useState(undefined as undefined | string);

  const handleOpenChange = (
    isOpen: boolean,
    triggerOpenChange: OnOpenChanged
  ) => {
    if (!isOpen) {
      setVatNum(undefined);
    }
    triggerOpenChange(isOpen);
  };

  const handleButtonPress = () => {
    onDone(vatNum);
  };

  return (
    <Modal isOpen={isOpen} isDismissable onOpenChange={onOpenChange}>
      <ModalContent>
        <ModalHeader>Төлбөр төлөх</ModalHeader>
        <ModalBody>
          <CollapsibleTriggered
            className=" "
            trigger={(handleTriggerOpenChange: OnOpenChanged) => (
              <Checkbox
                value="1"
                name=""
                onValueChange={(isSelected: boolean) => {
                  handleOpenChange(isSelected, handleTriggerOpenChange);
                }}
              >
                НӨАТ Байгууллагаар
              </Checkbox>
            )}
          >
            <Input
              value={vatNum ?? ""}
              label="Байгууллагын регистрийн дугаар"
              onValueChange={setVatNum}
            />
          </CollapsibleTriggered>
        </ModalBody>
        <ModalFooter>
          <Button color="primary" onPress={handleButtonPress}>
            Нэхэмжлэх үүсгэх
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
