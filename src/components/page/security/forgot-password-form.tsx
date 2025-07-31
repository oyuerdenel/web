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
import { requestResetPassword } from "@/actions/security";
import { useEffect } from "react";

const initialState: BogdResponse<any> = {
  error: null,
  data: null,
};

export default function ForgotPasswordForm({ onFlipBack }: { onFlipBack?: () => void }) {
  const t = useTranslations("security");
  const [response, formAction] = useFormState(
    requestResetPassword,
    initialState
  );
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  var router = useRouter();

  useEffect(() => {
    if (response?.data && typeof onOpen == "function") onOpen();
  }, [response?.data, onOpen]);

  return (
    <div>
      <h2 className="ml-3">{t("reset-password")}</h2>

      <form action={formAction} style={{ width: "100%" }}>
        <div className="flex w-full flex-wrap md:flex-row  p-3">
          {!!response?.error && <span>{response.message}</span>}
          <Input
            isRequired
            type="text"
            label={t("username")}
            name="username"
            size="sm"
            className="mb-3"
          />
          <Input
            isRequired
            type="email"
            label={t("email")}
            size="sm"
            name="email"
          />


        </div>
        <div className=" mt-4">
          <SendButton fullWidth type="submit" className="mt-2" color="primary" />
        </div>
        <div>
          {/* <CancelButton color="secondary" /> */}
          <CancelButton
            fullWidth
            color="secondary"
            className="mt-2"
            onPress={onFlipBack}
          />
        </div>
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

      </form>
    </div>
  );
}
