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
        className="font-bold border-1 border-secondary-500 text-[10px] bg-secondary-300 text-background"
      >
        {t("pending")}
      </Chip>
    );
  }

  if (status === InvoiceStatus.INVOICEREJ) {
    return (
      <Chip
        variant="flat"
        className="font-bold border-1 border-rejected-500 text-[10px] bg-rejected-400 text-background"
      >
        INVOICEREJ
      </Chip>
    );
  }

  if (status === InvoiceStatus.REJECTED) {
    return (
      <Chip
        variant="flat"
        className="font-bold border-1 border-rejected-500 text-[10px] bg-rejected-400 text-background"
      >
        Татгалзсан
      </Chip>
    );
  }
  if (status === InvoiceStatus.ACCEPTED) {
    return (
      <Chip
        variant="flat"
        className="font-bold border-1 border-primary-500 text-[10px] bg-primary-400 text-background"
      >
        {t("accepted")}
      </Chip>
    );
  }
}