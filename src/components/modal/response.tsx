"use client"

import { cn } from "@/lib/tailwindUtils";
import { Button, Modal, ModalBody, ModalContent, ModalFooter, ModalProps } from "@heroui/react";
import { useTranslations } from "next-intl";
import { ReactNode } from "react";
import { CiCircleCheck, CiCircleRemove } from "react-icons/ci";

export default function ResponseModal({ success, children, onClose, ...props }: Omit<ModalProps, "children"> & { success: boolean, children: ReactNode }) {
  const t = useTranslations("global");
  return <Modal
    backdrop="opaque"
    size={success ? "5xl" : undefined}
    onClose={onClose}
    {...props}
  >
    <ModalContent
      className={cn(
        "border-b-2",
        success ? "border-primary" : "border-warning"
      )}
    >
      {children}
      <ModalFooter className="justify-center items-center">
        <Button
          color={success ? "primary" : "secondary"}
          onPress={onClose}
        >
          {success ? t("close") : t("try-again")}
        </Button>
      </ModalFooter>
    </ModalContent>
  </Modal>;
}



function ResponseFailed({
  children,
  title,
}: {
  children: ReactNode;
  title?: string;
}) {
  return (
    <ModalBody className="flex flex-col items-center mt-lg">
      <CiCircleRemove className="text-[6rem] text-warning" />
      {title && (
        <span className="text-warning uppercase font-bold">{title}</span>
      )}
      {children}
    </ModalBody>
  );
}


function ResponseSuccess({
  children,
  title,
}: {
  children?: ReactNode;
  title?: ReactNode;
}) {
  return (
    <ModalBody className="flex flex-col items-center mt-lg">
      <CiCircleCheck className="text-[6rem] text-success" />
      {!!title && (typeof title === "string" && (
        <span className="text-success uppercase font-bold">{title}</span>
      ) || title)}
      {children}
    </ModalBody>
  );
}

export { ResponseFailed, ResponseSuccess }