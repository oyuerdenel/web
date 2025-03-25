"use client";
import TransferConfirmModal from "@/components/organism/transfer-confirm-modal";
import { Account } from "@/lib/data/types";
import { ReactNode } from "react";
import ConfirmOtpModal from "../../invoice/confirm-otp-modal";

/**
 * @todo incomplete do not use
 */
export default function ConfirmModal({
  onClose = () => {},
  children,
  fromAccount,
  ...props
}: {
  onClose?: () => void;
  isOpen: boolean;
  children?: ReactNode;
  title?: ReactNode;
  fromAccount?: Account;
  amount?: number;
}) {
  return (
    <ConfirmOtpModal
      onClose={onClose}
      {...props}
    >
      {children}
    </ConfirmOtpModal>
  );
}
