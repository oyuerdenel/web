"use client";
import TransferConfirmModal from "@/components/organism/transfer-confirm-modal";
import { Account } from "@/lib/data/types";
import { ReactNode } from "react";

/**
 * @todo incomplete do not use
 */
export default function PaymentModal({
  isOpen,
  onClose = () => {},
  children,
  ...props
}: {
  onClose?: () => void;
  isOpen: boolean;
  children?: ReactNode;
  title?: ReactNode;
  fromAccount?: Account;
}) {
  return (
    <TransferConfirmModal
      visible={isOpen}
      onClose={onClose}
      otpMessage=""
      isCorporate={false}
      {...props}
    >
      {children}
    </TransferConfirmModal>
  );
}
