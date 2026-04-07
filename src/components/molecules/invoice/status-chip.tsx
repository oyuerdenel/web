"use client";

import { Chip } from "@heroui/react";
import { useTranslations } from "next-intl";

type Props = {
  status: string;
};

export default function StatusChip({ status }: Props) {
  const t = useTranslations("paymentRequest");

  if (status === "PENDING") {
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