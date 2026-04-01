"use client";

import { Input } from "@/components/atom";
import CollapsibleTriggered, {
  OnOpenChanged,
} from "@/components/molecules/collapsible-triggered";
import {
  Button,
  Checkbox,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@heroui/react";
import { useTranslations } from "next-intl";
import { useState } from "react";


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
  const t = useTranslations("bpay");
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
        <ModalHeader>{t("pay-bill")}</ModalHeader>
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
                {t("tax-by-org")}
              </Checkbox>
            )}
          >
            <Input
              value={vatNum ?? ""}
              label={t("organization-reg-num")}
              onValueChange={setVatNum}
            />
          </CollapsibleTriggered>
        </ModalBody>
        <ModalFooter>
          <Button color="primary" onPress={handleButtonPress}>
            {t("create-invoice")}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
