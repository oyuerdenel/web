"use client";
import { Chip } from "@heroui/react";
import { useTranslations } from "next-intl";
import { InvoiceStatus } from "@/lib/data/types";

type Props = {
  status: string;
};

export default function StatusChip({ status }: Props) {
  const t = useTranslations("paymentRequest");

  if (status === InvoiceStatus.PENDING) {
    return (
      <Chip
        variant="flat"
        color="warning"
        className="font-bold border-1 border-warning-200 text-[10px]"
      >
        {t("pending")}
      </Chip>
    );
  }

  if (status === InvoiceStatus.INVOICEREJ) {
    return (
      <Chip
        variant="flat"
        color="danger"
        className="font-bold border-1 border-danger-200 text-[10px]"
      >
        INVOICEREJ
      </Chip>
    );
  }

  if (status === InvoiceStatus.REJECTED) {
    return (
      <Chip
        variant="flat"
        color="danger"
        className="font-bold border-1 border-danger-200 text-[10px]"
      >
        Татгалзсан
      </Chip>
    );
  }
  if (status === InvoiceStatus.ACCEPTED) {
    return (
      <Chip
        variant="flat"
        color="success"
        className="font-bold border-1 border-success-200 text-[10px]"
      >
        {t("accepted")}
      </Chip>
    );
  }
}