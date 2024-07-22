"use client";

import { useRouter } from "next/navigation";
import HeaderButton from "./header-button";
import { useTranslations } from "next-intl";

export default function TransferButton() {
  const t = useTranslations("global");
  const router = useRouter();
  return (
    <HeaderButton
      isIconOnly={false}
      color="primary"
      variant="solid"
      onPress={() => {
        router.push("/transfer");
      }}
    >
      {t("transfer").toUpperCase()}
    </HeaderButton>
  );
}
