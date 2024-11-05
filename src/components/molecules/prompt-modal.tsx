"use client";
import { useTranslations } from "next-intl";
import {
  Button,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "@nextui-org/react";
import { CancelButton } from "@/components/atom";
import { ReactNode } from "react";

export default function PromptModal({
  pending,
  isOpen,
  onClose,
  onApprove,
  title,
  prompt,
  positiveText,
}: {
  pending: boolean;
  isOpen: boolean;
  onClose: () => void;
  onApprove: () => void;
  title?: ReactNode;
  prompt?: ReactNode;
  positiveText?: string;
}) {
  const t = useTranslations("global");
  if (!prompt) {
    prompt = t("are-you-sure");
  }

  if (!positiveText) {
    positiveText = t("approve");
  }
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalContent>
        <ModalHeader>{title}</ModalHeader>
        <ModalBody>{prompt}</ModalBody>
        <ModalFooter>
          <CancelButton onPress={onClose} />
          <Button
            isLoading={pending}
            isDisabled={pending}
            color="primary"
            onPress={onApprove}
          >
            {positiveText}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
