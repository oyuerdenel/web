"use client";
import { Input } from "@heroui/react";
import { CancelButton, SendButton } from "@/components/atom";
import { useRouter } from "next/navigation";

import { useTranslations } from "next-intl";
import { useFormState } from "react-dom";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  useDisclosure,
} from "@heroui/react";

import { BogdResponse } from "@/types";
import { resetPassword } from "@/actions/security";
import { useEffect } from "react";

const initialState: BogdResponse<any> = {
  error: null,
  data: null
};

export default function ResetPasswordForm() {
  const t = useTranslations("security");
  const [response, formAction] = useFormState(resetPassword, initialState);
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  var router = useRouter();

  useEffect(() => {
    if (response?.data && typeof onOpen == "function") onOpen();
  }, [response?.data, onOpen]);

  return (
    <>
      <form action={formAction}>
        {!!response?.error && <span>{response.message}</span>}
        <Input
          isRequired
          type="password"
          placeholder={t("new-password")}
          name="newpassword"
        />
        <Input
          isRequired
          type="password"
          placeholder={t("confirm-new-password")}
          name="repeatedpassword"
        />
        <SendButton type="submit" color="primary" />
        <CancelButton color="secondary" />

      </form>
      <Modal
        isOpen={isOpen}
        defaultOpen={!!response?.data}
        onOpenChange={onOpenChange}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalBody>{response?.data?.message}</ModalBody>
              <ModalFooter>
                <Button
                  color="primary"
                  onPress={() => {
                    onClose();
                    router.replace("/");
                  }}
                >
                  {t("login")}
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}
