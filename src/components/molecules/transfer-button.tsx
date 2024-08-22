"use client";

import { useRouter } from "next/navigation";
import HeaderButton from "./header-button";
import { useTranslations } from "next-intl";
import Transaction from "../svg/transaction";

export default function TransferButton() {
  const t = useTranslations("global");
  const router = useRouter();

  return (
    <>
      <HeaderButton
        isIconOnly={false}
        color="primary"
        variant="solid"
        className="hidden md:flex"
        onPress={() => {
          router.push("/transfer");
        }}
        startContent={
          <Transaction
            className="fill-primary-foreground"
          />
        }
      >
        {t("transfer").toUpperCase()}
      </HeaderButton>
      <HeaderButton color="primary" variant="solid" className="md:hidden">
        <Transaction
          className="fill-primary-foreground"
          fill={undefined}
        />
      </HeaderButton>
    </>
  );
}
